import type { PagesFunction } from '@cloudflare/workers-types';
import {
  buildSessionCookie,
  createSessionToken,
  isSameOriginRequest,
  jsonResponse,
  verifyAdminPassword,
} from '../../_lib/auth';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }

  const configuredPassword = env.ADMIN_PASSWORD?.trim();
  if (!configuredPassword) {
    return jsonResponse(
      { error: 'ADMIN_PASSWORD environment variable is not configured in Cloudflare Pages.' },
      503,
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const password = typeof body.password === 'string' ? body.password : '';
  const valid = await verifyAdminPassword(password, configuredPassword);
  if (!valid) {
    return jsonResponse({ error: 'Incorrect administrator password.' }, 401);
  }

  const token = await createSessionToken(env);
  if (!token) {
    return jsonResponse({ error: 'Unable to sign session token.' }, 500);
  }

  return jsonResponse(
    { authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) },
  );
};
