import type { PagesFunction } from '@cloudflare/workers-types';
import { jsonResponse } from '../_lib/auth';
import type { Env } from '../_lib/types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  let body: {
    name?: unknown;
    email?: unknown;
    level?: unknown;
    topic?: unknown;
    message?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const level = typeof body.level === 'string' ? body.level.trim() : 'Foundation';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return jsonResponse({ error: 'Please enter your full name.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }
  if (topic.length < 2 || topic.length > 160) {
    return jsonResponse({ error: 'Please specify a subject or paper topic.' }, 400);
  }
  if (message.length < 10 || message.length > 2000) {
    return jsonResponse({ error: 'Please describe your doubt in at least 10 characters.' }, 400);
  }

  if (!env.DB) {
    return jsonResponse(
      {
        error:
          'Cloudflare D1 binding (DB) is not configured yet. Please email cmahustle17@gmail.com directly.',
      },
      503,
    );
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO inquiries (id, name, email, level, topic, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, name, email, level, topic, message, createdAt)
      .run();
  } catch (error) {
    return jsonResponse(
      { error: 'Unable to record your inquiry right now.', detail: (error as Error).message },
      500,
    );
  }

  return jsonResponse({ submitted: true, id, created_at: createdAt }, 201);
};
