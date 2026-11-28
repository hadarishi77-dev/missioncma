import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

type StudyLevel = 'Foundation' | 'Intermediate' | 'Final';
type MaterialType = 'Notes' | 'RTP' | 'MTP' | 'Past Paper';

interface MaterialRecord {
  id: string;
  title: string;
  level: StudyLevel;
  subject: string;
  type: MaterialType;
  file_key: string;
  file_name: string;
  file_size: number;
  created_at: string;
  updated_at: string;
}

const VALID_LEVELS: readonly StudyLevel[] = ['Foundation', 'Intermediate', 'Final'];
const VALID_TYPES: readonly MaterialType[] = ['Notes', 'RTP', 'MTP', 'Past Paper'];
const MAX_PDF_BYTES = 25 * 1024 * 1024;
const SESSION_COOKIE_NAME = 'mcma_session';

/** Generates a minimal, valid single-page PDF document for local dev preview */
function buildSamplePdfBuffer(title: string, level: string, subject: string, type: string): Buffer {
  const safe = (s: string) => s.replace(/[()\\]/g, '').slice(0, 72);
  const streamBody = [
    'BT',
    '/F1 18 Tf',
    '54 740 Td',
    `(Mission CMA - Study Material Preview) Tj`,
    '0 -32 Td',
    '/F1 14 Tf',
    `(${safe(title)}) Tj`,
    '0 -26 Td',
    '/F1 11 Tf',
    `(Level: ${safe(level)}  |  Subject: ${safe(subject)}  |  Type: ${safe(type)}) Tj`,
    '0 -28 Td',
    '(This PDF is served from the local development preview store.) Tj',
    '0 -18 Td',
    '(In production on Cloudflare Pages, uploaded PDFs stream directly from R2.) Tj',
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamBody, 'utf8')} >>\nstream\n${streamBody}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

function sendJson(res: ServerResponse, status: number, body: unknown, extraHeaders?: Record<string, string>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage, maxBytes = MAX_PDF_BYTES + 1024 * 1024): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

export function missionCmaDevApiPlugin(): Plugin {
  const sessionSecret = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
  let claimedPasswordHash: string | null = null;

  const seedMaterials: MaterialRecord[] = [
    {
      id: 'cma-fnd-acct-01',
      title: 'Fundamentals of Financial & Cost Accounting — Ledger & Trial Balance Notes',
      level: 'Foundation',
      subject: 'Paper 2: Fundamentals of Financial and Cost Accounting',
      type: 'Notes',
      file_key: 'materials/foundation/cma-fnd-acct-01.pdf',
      file_name: 'foundation-financial-cost-accounting-notes.pdf',
      file_size: 1842900,
      created_at: '2026-11-18T09:30:00.000Z',
      updated_at: '2026-11-18T09:30:00.000Z',
    },
    {
      id: 'cma-fnd-law-02',
      title: 'Business Laws & Communication — Contract Act & Negotiable Instruments MTP Set 1',
      level: 'Foundation',
      subject: 'Paper 1: Fundamentals of Business Laws and Business Communication',
      type: 'MTP',
      file_key: 'materials/foundation/cma-fnd-law-02.pdf',
      file_name: 'foundation-business-laws-mtp-1.pdf',
      file_size: 964200,
      created_at: '2026-11-16T14:15:00.000Z',
      updated_at: '2026-11-16T14:15:00.000Z',
    },
    {
      id: 'cma-int-cost-03',
      title: 'Cost Accounting — Standard Costing, Marginal Costing & Variance Revision Workbook',
      level: 'Intermediate',
      subject: 'Paper 8: Cost Accounting',
      type: 'Notes',
      file_key: 'materials/intermediate/cma-int-cost-03.pdf',
      file_name: 'intermediate-cost-accounting-variance-notes.pdf',
      file_size: 2740100,
      created_at: '2026-11-21T11:00:00.000Z',
      updated_at: '2026-11-21T11:00:00.000Z',
    },
    {
      id: 'cma-int-tax-04',
      title: 'Direct and Indirect Taxation — Assessment Year Revision Test Paper (RTP)',
      level: 'Intermediate',
      subject: 'Paper 7: Direct and Indirect Taxation',
      type: 'RTP',
      file_key: 'materials/intermediate/cma-int-tax-04.pdf',
      file_name: 'intermediate-taxation-rtp.pdf',
      file_size: 1510400,
      created_at: '2026-11-20T08:45:00.000Z',
      updated_at: '2026-11-20T08:45:00.000Z',
    },
    {
      id: 'cma-fin-scm-05',
      title: 'Strategic Cost Management — Activity Based Management & Transfer Pricing Case Compendium',
      level: 'Final',
      subject: 'Paper 16: Strategic Cost Management',
      type: 'Notes',
      file_key: 'materials/final/cma-fin-scm-05.pdf',
      file_name: 'final-strategic-cost-management-cases.pdf',
      file_size: 3412000,
      created_at: '2026-11-24T16:20:00.000Z',
      updated_at: '2026-11-24T16:20:00.000Z',
    },
    {
      id: 'cma-fin-cfr-06',
      title: 'Corporate Financial Reporting — Ind AS Consolidation & Valuation Past Paper Solutions',
      level: 'Final',
      subject: 'Paper 18: Corporate Financial Reporting',
      type: 'Past Paper',
      file_key: 'materials/final/cma-fin-cfr-06.pdf',
      file_name: 'final-corporate-financial-reporting-past-paper.pdf',
      file_size: 2180500,
      created_at: '2026-11-23T10:05:00.000Z',
      updated_at: '2026-11-23T10:05:00.000Z',
    },
  ];

  const materialsStore = new Map<string, MaterialRecord>(seedMaterials.map((m) => [m.id, m]));
  const pdfStore = new Map<string, Buffer>();
  for (const m of seedMaterials) {
    pdfStore.set(m.file_key, buildSamplePdfBuffer(m.title, m.level, m.subject, m.type));
  }

  function signToken(): string {
    const payload = Buffer.from(
      JSON.stringify({ role: 'admin', exp: Math.floor(Date.now() / 1000) + 86400 }),
      'utf8',
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifyToken(req: IncomingMessage): boolean {
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader
      .split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${SESSION_COOKIE_NAME}=`));
    if (!match) return false;
    const token = decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1));
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return false;
    const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    if (sig.length !== expected.length) return false;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        role?: string;
        exp?: number;
      };
      return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now() / 1000;
    } catch {
      return false;
    }
  }

  function formatCookie(req: IncomingMessage, value: string, maxAge: number): string {
    const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
    const isHttps = proto === 'https';
    if (isHttps) {
      return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAge}`;
    }
    return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
  }

  function verifyScrypt(password: string, stored: string): boolean {
    const [salt, expectedHex] = stored.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(expectedHex, 'hex'));
  }

  function hashScrypt(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  return {
    name: 'mission-cma-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/api/')) {
          return next();
        }

        const url = new URL(rawUrl, 'http://localhost:3000');
        const pathname = url.pathname;
        const method = (req.method || 'GET').toUpperCase();

        try {
          if (pathname === '/api/auth/me' && method === 'GET') {
            const envPassword = process.env.ADMIN_PASSWORD?.trim();
            const needsSetup = !envPassword && !claimedPasswordHash;
            return sendJson(res, 200, {
              authenticated: verifyToken(req),
              needsSetup,
              runtime: 'local-preview',
            });
          }

          if (pathname === '/api/auth/setup' && method === 'POST') {
            const envPassword = process.env.ADMIN_PASSWORD?.trim();
            if (envPassword || claimedPasswordHash) {
              return sendJson(res, 409, { error: 'Admin password is already configured.' });
            }
            const buf = await readBody(req, 64 * 1024);
            const body = JSON.parse(buf.toString('utf8')) as { password?: unknown };
            const password = typeof body.password === 'string' ? body.password.trim() : '';
            if (password.length < 8) {
              return sendJson(res, 400, { error: 'Choose an admin password with at least 8 characters.' });
            }
            claimedPasswordHash = hashScrypt(password);
            const token = signToken();
            return sendJson(res, 201, { authenticated: true }, {
              'Set-Cookie': formatCookie(req, token, 86400),
            });
          }

          if (pathname === '/api/auth/login' && method === 'POST') {
            const buf = await readBody(req, 64 * 1024);
            const body = JSON.parse(buf.toString('utf8')) as { password?: unknown };
            const password = typeof body.password === 'string' ? body.password : '';
            const envPassword = process.env.ADMIN_PASSWORD?.trim();

            let ok = false;
            if (envPassword) {
              const hashA = crypto.createHash('sha256').update(password).digest();
              const hashB = crypto.createHash('sha256').update(envPassword).digest();
              ok = crypto.timingSafeEqual(hashA, hashB);
            } else if (claimedPasswordHash) {
              ok = verifyScrypt(password, claimedPasswordHash);
            } else {
              return sendJson(res, 400, { error: 'Admin password not yet claimed.' });
            }

            if (!ok) {
              return sendJson(res, 401, { error: 'Incorrect administrator password.' });
            }
            const token = signToken();
            return sendJson(res, 200, { authenticated: true }, {
              'Set-Cookie': formatCookie(req, token, 86400),
            });
          }

          if (pathname === '/api/auth/logout' && method === 'POST') {
            return sendJson(res, 200, { authenticated: false }, {
              'Set-Cookie': formatCookie(req, '', 0),
            });
          }

          if (pathname === '/api/contact' && method === 'POST') {
            const buf = await readBody(req, 64 * 1024);
            const body = JSON.parse(buf.toString('utf8')) as {
              name?: string;
              email?: string;
              level?: string;
              topic?: string;
              message?: string;
            };
            if (!body.name || body.name.trim().length < 2) {
              return sendJson(res, 400, { error: 'Please enter your full name.' });
            }
            if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
              return sendJson(res, 400, { error: 'Please enter a valid email address.' });
            }
            if (!body.message || body.message.trim().length < 10) {
              return sendJson(res, 400, { error: 'Please describe your doubt in at least 10 characters.' });
            }
            return sendJson(res, 201, {
              submitted: true,
              id: crypto.randomUUID(),
              created_at: new Date().toISOString(),
            });
          }

          if (pathname === '/api/icmai-news' && method === 'GET') {
            const decode = (input: string) =>
              input
                .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
                  String.fromCodePoint(Number.parseInt(hex, 16)),
                )
                .replace(/&#(\d+);/g, (_, dec: string) =>
                  String.fromCodePoint(Number.parseInt(dec, 10)),
                )
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&apos;/g, "'")
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&nbsp;/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();

            const normalizeUrl = (href: string): string | null => {
              const t = href.trim();
              if (!t || t === '#' || t.toLowerCase().startsWith('javascript:')) return null;
              try {
                const u = t.startsWith('http') ? new URL(t) : new URL(t, 'https://icmai.in');
                return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
              } catch {
                return null;
              }
            };

            const fallback = [
              {
                id: 'fb-1',
                title: 'Intermediate and Final Examination Time Table & Programme – December 2026',
                date: 'Exam Schedule',
                category: 'Student Update',
                url: 'https://cdn.icmai.in/upload/students/December_2026_Inter_Final_20260813143653.pdf',
                isPdf: true,
              },
              {
                id: 'fb-2',
                title: 'Foundation Course Examination Time Table & Programme – December 2026',
                date: 'Exam Schedule',
                category: 'Student Update',
                url: 'https://cdn.icmai.in/upload/students/DECEMBER_2026_FOUNDATION_20260813143427.pdf',
                isPdf: true,
              },
              {
                id: 'fb-3',
                title: 'Global Cost and Management Accountants Convention (GCMAC) 2027, The Ashok, Delhi',
                date: '28-11-2026',
                category: 'ICMAI News',
                url: 'https://icmai.co.in/gcmac2027/',
                isPdf: false,
              },
            ];

            try {
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 6000);
              const [stuHtml, homeHtml] = await Promise.all([
                fetch('https://icmai.in/ClntStudents/UpdateandAnnouncements', {
                  signal: controller.signal,
                  headers: { 'User-Agent': 'Mozilla/5.0' },
                }).then((r) => r.text()),
                fetch('https://icmai.in/Home/Index', {
                  signal: controller.signal,
                  headers: { 'User-Agent': 'Mozilla/5.0' },
                }).then((r) => r.text()),
              ]);
              clearTimeout(timer);

              const items: Array<{
                id: string;
                title: string;
                date: string;
                category: 'Student Update' | 'ICMAI News';
                url: string;
                isPdf: boolean;
              }> = [];
              const seen = new Set<string>();

              const stuBlock =
                stuHtml.match(/<div class="disciplinary-wrap">[\s\S]*?<ul>([\s\S]*?)<\/ul>/i)?.[1] || '';
              for (const m of stuBlock.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
                const u = normalizeUrl(m[1]);
                const title = decode(m[2].replace(/<[^>]+>/g, ' '));
                if (!u || title.length < 8 || seen.has(u)) continue;
                seen.add(u);
                items.push({
                  id: `stu-${items.length + 1}`,
                  title,
                  date: 'Student Notice',
                  category: 'Student Update',
                  url: u,
                  isPdf: u.toLowerCase().includes('.pdf'),
                });
                if (items.length >= 8) break;
              }

              for (const m of homeHtml.matchAll(
                /<div class="single-slide">\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
              )) {
                const u = normalizeUrl(m[1]);
                const inner = m[2];
                const dMatch = inner.match(/<b>[\s\S]*?(\d{2}-\d{2}-\d{4})[\s\S]*?<\/b>/i);
                const title = decode(inner.replace(/<b>[\s\S]*?<\/b>/i, ' ').replace(/<[^>]+>/g, ' '));
                if (!u || title.length < 8 || seen.has(u)) continue;
                seen.add(u);
                items.push({
                  id: `home-${items.length + 1}`,
                  title,
                  date: dMatch ? dMatch[1] : 'Official News',
                  category: 'ICMAI News',
                  url: u,
                  isPdf: u.toLowerCase().includes('.pdf'),
                });
                if (items.length >= 12) break;
              }

              return sendJson(res, 200, {
                source: items.length > 0 ? 'live' : 'fallback',
                fetchedAt: new Date().toISOString(),
                officialPortalUrl: 'https://icmai.in/ClntStudents/UpdateandAnnouncements',
                items: items.length > 0 ? items : fallback,
              });
            } catch {
              return sendJson(res, 200, {
                source: 'fallback',
                fetchedAt: new Date().toISOString(),
                officialPortalUrl: 'https://icmai.in/ClntStudents/UpdateandAnnouncements',
                items: fallback,
              });
            }
          }

          if (pathname === '/api/materials' && method === 'GET') {
            const level = url.searchParams.get('level')?.trim() || '';
            const type = url.searchParams.get('type')?.trim() || '';
            const subject = url.searchParams.get('subject')?.trim().toLowerCase() || '';
            const q = url.searchParams.get('q')?.trim().toLowerCase() || '';

            const list = Array.from(materialsStore.values())
              .filter((item) => (!level || item.level === level))
              .filter((item) => (!type || item.type === type))
              .filter((item) => (!subject || item.subject.toLowerCase() === subject))
              .filter(
                (item) =>
                  !q ||
                  item.title.toLowerCase().includes(q) ||
                  item.subject.toLowerCase().includes(q),
              )
              .sort((a, b) => b.created_at.localeCompare(a.created_at));

            return sendJson(res, 200, { materials: list });
          }

          if (pathname === '/api/materials' && method === 'POST') {
            if (!verifyToken(req)) {
              return sendJson(res, 401, { error: 'Administrator authentication required.' });
            }
            const rawBody = await readBody(req);
            const contentType = req.headers['content-type'] || '';
            const request = new Request('http://localhost/api/materials', {
              method: 'POST',
              headers: { 'content-type': contentType },
              body: new Uint8Array(rawBody),
            });
            const form = await request.formData();
            const title = String(form.get('title') ?? '').trim();
            const level = String(form.get('level') ?? '').trim() as StudyLevel;
            const subject = String(form.get('subject') ?? '').trim();
            const type = String(form.get('type') ?? '').trim() as MaterialType;
            const fileEntry = form.get('file');

            if (title.length < 2 || title.length > 180) {
              return sendJson(res, 400, { error: 'Title must be between 2 and 180 characters.' });
            }
            if (!VALID_LEVELS.includes(level)) {
              return sendJson(res, 400, { error: 'Invalid CMA level selected.' });
            }
            if (subject.length < 2 || subject.length > 120) {
              return sendJson(res, 400, { error: 'Subject must be between 2 and 120 characters.' });
            }
            if (!VALID_TYPES.includes(type)) {
              return sendJson(res, 400, { error: 'Invalid material type selected.' });
            }
            if (!(fileEntry instanceof File)) {
              return sendJson(res, 400, { error: 'A PDF file is required.' });
            }
            if (fileEntry.size <= 0 || fileEntry.size > MAX_PDF_BYTES) {
              return sendJson(res, 400, { error: 'PDF size must be at most 25 MB.' });
            }
            const fileBuf = Buffer.from(await fileEntry.arrayBuffer());
            if (fileBuf.subarray(0, 5).toString('ascii') !== '%PDF-') {
              return sendJson(res, 400, { error: 'Uploaded file is not a valid PDF document.' });
            }

            const id = crypto.randomUUID();
            const safeName = (fileEntry.name || 'material.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
            const fileKey = `materials/${level.toLowerCase()}/${id}-${safeName}`;
            const now = new Date().toISOString();

            const record: MaterialRecord = {
              id,
              title,
              level,
              subject,
              type,
              file_key: fileKey,
              file_name: safeName,
              file_size: fileEntry.size,
              created_at: now,
              updated_at: now,
            };

            pdfStore.set(fileKey, fileBuf);
            materialsStore.set(id, record);
            return sendJson(res, 201, { material: record });
          }

          const fileMatch = pathname.match(/^\/api\/materials\/([^/]+)\/file$/);
          if (fileMatch && method === 'GET') {
            const id = decodeURIComponent(fileMatch[1]);
            const record = materialsStore.get(id);
            if (!record) {
              res.statusCode = 404;
              res.end('Study material not found.');
              return;
            }
            const pdf = pdfStore.get(record.file_key);
            if (!pdf) {
              res.statusCode = 404;
              res.end('PDF missing.');
              return;
            }
            const isDownload = url.searchParams.get('download') === '1';
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader(
              'Content-Disposition',
              `${isDownload ? 'attachment' : 'inline'}; filename="${record.file_name}"`,
            );
            res.setHeader('Content-Length', String(pdf.length));
            res.end(pdf);
            return;
          }

          const itemMatch = pathname.match(/^\/api\/materials\/([^/]+)$/);
          if (itemMatch && (method === 'PATCH' || method === 'DELETE')) {
            if (!verifyToken(req)) {
              return sendJson(res, 401, { error: 'Administrator authentication required.' });
            }
            const id = decodeURIComponent(itemMatch[1]);
            const existing = materialsStore.get(id);
            if (!existing) {
              return sendJson(res, 404, { error: 'Study material not found.' });
            }

            if (method === 'DELETE') {
              pdfStore.delete(existing.file_key);
              materialsStore.delete(id);
              return sendJson(res, 200, { deleted: true, id });
            }

            const buf = await readBody(req, 64 * 1024);
            const body = JSON.parse(buf.toString('utf8')) as {
              title?: string;
              level?: StudyLevel;
              subject?: string;
              type?: MaterialType;
            };
            const title = (body.title ?? '').trim();
            const level = body.level as StudyLevel;
            const subject = (body.subject ?? '').trim();
            const type = body.type as MaterialType;

            if (title.length < 2 || !VALID_LEVELS.includes(level) || subject.length < 2 || !VALID_TYPES.includes(type)) {
              return sendJson(res, 400, { error: 'Invalid material details.' });
            }

            const updated: MaterialRecord = {
              ...existing,
              title,
              level,
              subject,
              type,
              updated_at: new Date().toISOString(),
            };
            materialsStore.set(id, updated);
            return sendJson(res, 200, { material: updated });
          }

          return sendJson(res, 404, { error: 'API route not found.' });
        } catch (err) {
          if ((err as Error).message === 'PAYLOAD_TOO_LARGE') {
            return sendJson(res, 413, { error: 'File exceeds the 25 MB upload limit.' });
          }
          return sendJson(res, 500, { error: 'Internal dev server error.' });
        }
      });
    },
  };
}
