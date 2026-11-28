import type { PagesFunction } from '@cloudflare/workers-types';
import { isAdminAuthenticated, jsonResponse } from '../../_lib/auth';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const authenticated = await isAdminAuthenticated(request, env);
  return jsonResponse({
    authenticated,
    needsSetup: false,
    runtime: 'cloudflare',
  });
};
