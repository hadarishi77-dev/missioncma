import type { PagesFunction } from '@cloudflare/workers-types';
import { buildLogoutCookie, isSameOriginRequest, jsonResponse } from '../../_lib/auth';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request } = context;
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }
  return jsonResponse(
    { authenticated: false },
    200,
    { 'Set-Cookie': buildLogoutCookie(request) },
  );
};
