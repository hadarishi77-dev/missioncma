import type { PagesFunction } from '@cloudflare/workers-types';
import type { Env } from '../_lib/types';

export interface IcmaiNewsItem {
  id: string;
  title: string;
  date: string;
  category: 'Student Update' | 'ICMAI News';
  url: string;
  isPdf: boolean;
}

const ICMAI_STUDENT_UPDATES_URL = 'https://icmai.in/ClntStudents/UpdateandAnnouncements';
const ICMAI_HOME_URL = 'https://icmai.in/Home/Index';

const FALLBACK_ITEMS: IcmaiNewsItem[] = [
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
  {
    id: 'fb-4',
    title: 'Announcement regarding Evaluated Answer Script Retention Policy',
    date: 'Examination',
    category: 'Student Update',
    url: 'https://dwpivt501gtb6.cloudfront.net/upload/students/pdf/Announcement_EASRP_0403_2025.pdf',
    isPdf: true,
  },
];

function decodeHtmlEntities(input: string): string {
  return input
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
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '));
}

function normalizeIcmaiUrl(rawHref: string): string | null {
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed === '#' || trimmed.toLowerCase().startsWith('javascript:')) {
    return null;
  }
  try {
    const resolved = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed, 'https://icmai.in');
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

function parseStudentAnnouncements(html: string): IcmaiNewsItem[] {
  const sectionMatch = html.match(
    /<div class="disciplinary-wrap">[\s\S]*?<ul>([\s\S]*?)<\/ul>/i,
  );
  const block = sectionMatch ? sectionMatch[1] : '';
  if (!block) return [];

  const items: IcmaiNewsItem[] = [];
  const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(block)) !== null) {
    const url = normalizeIcmaiUrl(match[1]);
    const title = stripTags(match[2]);
    if (!url || title.length < 8) continue;

    items.push({
      id: `stu-${items.length + 1}`,
      title,
      date: 'Student Notice',
      category: 'Student Update',
      url,
      isPdf: url.toLowerCase().includes('.pdf'),
    });
    if (items.length >= 10) break;
  }
  return items;
}

function parseHomeTickerNews(html: string): IcmaiNewsItem[] {
  const items: IcmaiNewsItem[] = [];
  const slideRegex =
    /<div class="single-slide">\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = slideRegex.exec(html)) !== null) {
    const url = normalizeIcmaiUrl(match[1]);
    const inner = match[2];
    const dateMatch = inner.match(/<b>[\s\S]*?(\d{2}-\d{2}-\d{4})[\s\S]*?<\/b>/i);
    const date = dateMatch ? dateMatch[1] : 'Official News';
    const titleWithoutDate = inner.replace(/<b>[\s\S]*?<\/b>/i, ' ');
    const title = stripTags(titleWithoutDate);
    if (!url || title.length < 8) continue;

    items.push({
      id: `home-${items.length + 1}`,
      title,
      date,
      category: 'ICMAI News',
      url,
      isPdf: url.toLowerCase().includes('.pdf'),
    });
    if (items.length >= 8) break;
  }
  return items;
}

async function fetchTextWithTimeout(url: string, timeoutMs = 6000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MissionCMA/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const bypassCache = url.searchParams.get('refresh') === '1';

  try {
    const [studentHtml, homeHtml] = await Promise.all([
      fetchTextWithTimeout(ICMAI_STUDENT_UPDATES_URL),
      fetchTextWithTimeout(ICMAI_HOME_URL),
    ]);

    const studentItems = parseStudentAnnouncements(studentHtml);
    const homeItems = parseHomeTickerNews(homeHtml);
    const seenUrls = new Set<string>();
    const combined: IcmaiNewsItem[] = [];

    for (const item of [...studentItems, ...homeItems]) {
      if (seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      combined.push(item);
    }

    const items = combined.length > 0 ? combined.slice(0, 12) : FALLBACK_ITEMS;
    const source = combined.length > 0 ? 'live' : 'fallback';

    return new Response(
      JSON.stringify({
        source,
        fetchedAt: new Date().toISOString(),
        officialPortalUrl: ICMAI_STUDENT_UPDATES_URL,
        items,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': bypassCache
            ? 'no-store'
            : 'public, max-age=900, stale-while-revalidate=3600',
        },
      },
    );
  } catch {
    return new Response(
      JSON.stringify({
        source: 'fallback',
        fetchedAt: new Date().toISOString(),
        officialPortalUrl: ICMAI_STUDENT_UPDATES_URL,
        items: FALLBACK_ITEMS,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      },
    );
  }
};
