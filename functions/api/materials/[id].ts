import type { PagesFunction } from '@cloudflare/workers-types';
import { isAdminAuthenticated, isSameOriginRequest, jsonResponse } from '../../_lib/auth';
import { deletePdfObject, getStorageStatusError } from '../../_lib/storage';
import {
  VALID_LEVELS,
  VALID_TYPES,
  type Env,
  type MaterialRecord,
  type MaterialType,
  type StudyLevel,
} from '../../_lib/types';

export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;

  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }

  const authenticated = await isAdminAuthenticated(request, env);
  if (!authenticated) {
    return jsonResponse({ error: 'Administrator authentication required.' }, 401);
  }

  if (!env.DB) {
    return jsonResponse(
      { error: 'Cloudflare D1 binding (DB) is not configured yet in Pages Settings -> Functions -> Bindings.' },
      503,
    );
  }

  const id = typeof params.id === 'string' ? params.id.trim() : '';
  if (!id) {
    return jsonResponse({ error: 'Material ID is required.' }, 400);
  }

  let body: { title?: unknown; level?: unknown; subject?: unknown; type?: unknown };
  try {
    body = (await request.json()) as {
      title?: unknown;
      level?: unknown;
      subject?: unknown;
      type?: unknown;
    };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const level = typeof body.level === 'string' ? (body.level.trim() as StudyLevel) : ('' as StudyLevel);
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const type = typeof body.type === 'string' ? (body.type.trim() as MaterialType) : ('' as MaterialType);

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

  const now = new Date().toISOString();
  const updateResult = await env.DB.prepare(
    `UPDATE materials
     SET title = ?, level = ?, subject = ?, type = ?, updated_at = ?
     WHERE id = ?`,
  )
    .bind(title, level, subject, type, now, id)
    .run();

  if (!updateResult.meta.changes) {
    return jsonResponse({ error: 'Study material not found.' }, 404);
  }

  const updated = await env.DB.prepare(
    `SELECT id, title, level, subject, type, file_key, file_name, file_size, created_at, updated_at
     FROM materials WHERE id = ?`,
  )
    .bind(id)
    .first<MaterialRecord>();

  return jsonResponse({ material: updated });
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;

  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }

  const authenticated = await isAdminAuthenticated(request, env);
  if (!authenticated) {
    return jsonResponse({ error: 'Administrator authentication required.' }, 401);
  }

  if (!env.DB) {
    return jsonResponse(
      { error: 'Cloudflare D1 (DB) binding is not configured yet.' },
      503,
    );
  }

  const storageError = getStorageStatusError(env);
  if (storageError) {
    return jsonResponse({ error: storageError }, 503);
  }

  const id = typeof params.id === 'string' ? params.id.trim() : '';
  if (!id) {
    return jsonResponse({ error: 'Material ID is required.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id, file_key FROM materials WHERE id = ?')
    .bind(id)
    .first<{ id: string; file_key: string }>();

  if (!existing) {
    return jsonResponse({ error: 'Study material not found.' }, 404);
  }

  await deletePdfObject(env, existing.file_key);
  await env.DB.prepare('DELETE FROM materials WHERE id = ?').bind(id).run();

  return jsonResponse({ deleted: true, id });
};
