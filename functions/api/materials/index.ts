import type { PagesFunction } from '@cloudflare/workers-types';
import { isAdminAuthenticated, isSameOriginRequest, jsonResponse } from '../../_lib/auth';
import { deletePdfObject, getStorageStatusError, putPdfObject } from '../../_lib/storage';
import {
  MAX_PDF_BYTES,
  VALID_LEVELS,
  VALID_TYPES,
  type Env,
  type MaterialRecord,
  type MaterialType,
  type StudyLevel,
} from '../../_lib/types';

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function hasPdfMagicHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 5) return false;
  const header = new Uint8Array(buffer, 0, 5);
  // "%PDF-"
  return (
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46 &&
    header[4] === 0x2d
  );
}

function sanitizeFileName(rawName: string): string {
  const base = rawName.split(/[/\\]/).pop() || 'study-material.pdf';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ materials: [], unconfigured: true });
  }
  const url = new URL(request.url);
  const level = url.searchParams.get('level')?.trim() || '';
  const subject = url.searchParams.get('subject')?.trim() || '';
  const type = url.searchParams.get('type')?.trim() || '';
  const q = url.searchParams.get('q')?.trim() || '';

  const clauses: string[] = [];
  const params: unknown[] = [];

  if (level && VALID_LEVELS.includes(level as StudyLevel)) {
    clauses.push('level = ?');
    params.push(level);
  }
  if (type && VALID_TYPES.includes(type as MaterialType)) {
    clauses.push('type = ?');
    params.push(type);
  }
  if (subject) {
    clauses.push('LOWER(subject) = LOWER(?)');
    params.push(subject);
  }
  if (q) {
    const escaped = `%${escapeLike(q)}%`;
    clauses.push("(title LIKE ? ESCAPE '\\' OR subject LIKE ? ESCAPE '\\')");
    params.push(escaped, escaped);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `
    SELECT id, title, level, subject, type, file_key, file_name, file_size, created_at, updated_at
    FROM materials
    ${whereSql}
    ORDER BY created_at DESC
    LIMIT 200
  `;

  try {
    const stmt = env.DB.prepare(sql).bind(...params);
    const result = await stmt.all<MaterialRecord>();
    return jsonResponse({ materials: result.results ?? [] });
  } catch (error) {
    return jsonResponse(
      { error: 'Unable to fetch study materials from database.', detail: (error as Error).message },
      500,
    );
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }

  const authenticated = await isAdminAuthenticated(request, env);
  if (!authenticated) {
    return jsonResponse({ error: 'Administrator authentication required.' }, 401);
  }

  if (!env.DB) {
    return jsonResponse(
      {
        error:
          'Cloudflare D1 (DB) binding is not configured yet in Pages Settings -> Bindings.',
      },
      503,
    );
  }

  const storageError = getStorageStatusError(env);
  if (storageError) {
    return jsonResponse({ error: storageError }, 503);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ error: 'Expected multipart/form-data payload.' }, 400);
  }

  const title = String(formData.get('title') ?? '').trim();
  const level = String(formData.get('level') ?? '').trim() as StudyLevel;
  const subject = String(formData.get('subject') ?? '').trim();
  const type = String(formData.get('type') ?? '').trim() as MaterialType;
  const fileEntry = formData.get('file');

  if (title.length < 2 || title.length > 180) {
    return jsonResponse({ error: 'Title must be between 2 and 180 characters.' }, 400);
  }
  if (!VALID_LEVELS.includes(level)) {
    return jsonResponse({ error: 'Invalid CMA level selected.' }, 400);
  }
  if (subject.length < 2 || subject.length > 120) {
    return jsonResponse({ error: 'Subject must be between 2 and 120 characters.' }, 400);
  }
  if (!VALID_TYPES.includes(type)) {
    return jsonResponse({ error: 'Invalid material type selected.' }, 400);
  }
  if (!(fileEntry instanceof File)) {
    return jsonResponse({ error: 'A PDF file is required.' }, 400);
  }
  if (fileEntry.size <= 0 || fileEntry.size > MAX_PDF_BYTES) {
    return jsonResponse({ error: 'PDF size must be greater than 0 and at most 25 MB.' }, 400);
  }

  const originalName = sanitizeFileName(fileEntry.name || 'material.pdf');
  const mimeType = (fileEntry.type || '').toLowerCase();
  if (mimeType && mimeType !== 'application/pdf' && mimeType !== 'application/octet-stream') {
    return jsonResponse({ error: 'Only PDF files are permitted.' }, 400);
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  if (!hasPdfMagicHeader(arrayBuffer)) {
    return jsonResponse({ error: 'Uploaded file does not have a valid PDF signature (%PDF-).' }, 400);
  }

  const id = crypto.randomUUID();
  const safeLevelSlug = level.toLowerCase();
  const fileKey = `materials/${safeLevelSlug}/${id}-${originalName}`;
  const now = new Date().toISOString();

  try {
    await putPdfObject(env, fileKey, arrayBuffer, {
      title,
      level,
      subject,
      type,
    });
  } catch (error) {
    return jsonResponse(
      { error: 'Failed to store PDF file.', detail: (error as Error).message },
      502,
    );
  }

  try {
    await env.DB.prepare(
      `INSERT INTO materials (id, title, level, subject, type, file_key, file_name, file_size, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, title, level, subject, type, fileKey, originalName, fileEntry.size, now, now)
      .run();
  } catch (error) {
    await deletePdfObject(env, fileKey).catch(() => {});
    return jsonResponse(
      { error: 'Failed to record study material metadata.', detail: (error as Error).message },
      500,
    );
  }

  const created: MaterialRecord = {
    id,
    title,
    level,
    subject,
    type,
    file_key: fileKey,
    file_name: originalName,
    file_size: fileEntry.size,
    created_at: now,
    updated_at: now,
  };

  return jsonResponse({ material: created }, 201);
};
