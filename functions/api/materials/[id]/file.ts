import type { PagesFunction } from '@cloudflare/workers-types';
import type { Env } from '../../../_lib/types';

function safeDispositionFilename(name: string): string {
  return name.replace(/["\\\r\n]/g, '_');
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const id = typeof params.id === 'string' ? params.id.trim() : '';

  if (!id) {
    return new Response('Missing material ID.', { status: 400 });
  }

  if (!env.DB || !env.BUCKET) {
    return new Response('Cloudflare D1 (DB) and R2 (BUCKET) bindings are not configured yet.', {
      status: 503,
    });
  }

  const record = await env.DB.prepare('SELECT file_key, file_name FROM materials WHERE id = ?')
    .bind(id)
    .first<{ file_key: string; file_name: string }>();

  if (!record) {
    return new Response('Study material not found.', { status: 404 });
  }

  const object = await env.BUCKET.get(record.file_key);
  if (!object) {
    return new Response('PDF file missing from storage.', { status: 404 });
  }

  const url = new URL(request.url);
  const isDownload = url.searchParams.get('download') === '1';
  const disposition = isDownload ? 'attachment' : 'inline';
  const safeName = safeDispositionFilename(record.file_name || 'study-material.pdf');

  const headers = new Headers();
  headers.set('Content-Type', 'application/pdf');
  headers.set('Content-Disposition', `${disposition}; filename="${safeName}"`);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Cache-Control', 'public, max-age=3600');
  if (typeof object.size === 'number') {
    headers.set('Content-Length', String(object.size));
  }

  return new Response(object.body as unknown as BodyInit, {
    status: 200,
    headers,
  });
};
