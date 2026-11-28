import type { Env } from './types';

const DEFAULT_STORAGE_BRANCH = 'pdf-storage';
const GITHUB_API_BASE = 'https://api.github.com';
const REPO_NAME_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const BRANCH_NAME_PATTERN = /^[A-Za-z0-9._/-]{1,80}$/;

export interface StoredPdfStream {
  body: BodyInit | null;
  size?: number;
}

interface GithubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}

function normalizeRepoSlug(raw?: string): string {
  if (!raw) return '';
  let cleaned = raw.trim().replace(/^['"]|['"]$/g, '');
  cleaned = cleaned.replace(/^https?:\/\/github\.com\//i, '');
  cleaned = cleaned.replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  return cleaned;
}

function normalizeToken(raw?: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
}

function getGithubConfig(env: Env): GithubConfig | null {
  const token = normalizeToken(env.GITHUB_TOKEN);
  const repoSlug = normalizeRepoSlug(env.GITHUB_REPO);
  if (!token || !repoSlug || !REPO_NAME_PATTERN.test(repoSlug)) {
    return null;
  }
  const [owner, repo] = repoSlug.split('/');
  const rawBranch = env.GITHUB_BRANCH?.trim() || DEFAULT_STORAGE_BRANCH;
  const branch = BRANCH_NAME_PATTERN.test(rawBranch) ? rawBranch : DEFAULT_STORAGE_BRANCH;
  return { token, owner, repo, branch };
}

export function getStorageStatusError(env: Env): string | null {
  if (env.BUCKET) return null;
  const token = normalizeToken(env.GITHUB_TOKEN);
  const repoSlug = normalizeRepoSlug(env.GITHUB_REPO);
  if (token && !REPO_NAME_PATTERN.test(repoSlug)) {
    return 'GITHUB_REPO environment variable is missing or invalid (expected format: hadarishi77-dev/missioncma).';
  }
  if (!token) {
    return 'PDF storage is not configured. Set GITHUB_TOKEN + GITHUB_REPO (or bind R2 BUCKET) in Cloudflare Pages Settings.';
  }
  return null;
}

function explainGithubHttpError(status: number, action: string, detail: string, cfg: GithubConfig): string {
  if (status === 401) {
    return `GitHub rejected GITHUB_TOKEN (401 Unauthorized) during ${action}. Re-check or regenerate your GitHub token.`;
  }
  if (status === 403) {
    return `GitHub denied permission (403) during ${action}. Edit your GitHub token and grant "Contents: Read and write" access to ${cfg.owner}/${cfg.repo}.`;
  }
  if (status === 404) {
    return `GitHub repo "${cfg.owner}/${cfg.repo}" was not found or token lacks access (404). Check GITHUB_REPO and token repository access.`;
  }
  return `GitHub ${action} failed (${status}): ${detail.slice(0, 180)}`;
}

function githubHeaders(token: string, accept = 'application/vnd.github+json'): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: accept,
    'User-Agent': 'MissionCMA-Portal/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

function encodeGithubPath(fileKey: string): string {
  return fileKey
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * Chunked base64 encoding in multiples of 3 bytes to prevent stack overflow
 * and keep memory overhead low for PDFs up to 25 MB on Cloudflare Workers.
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 30720; // divisible by 3 so intermediate chunks have zero '=' padding
  const parts: string[] = [];

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const end = Math.min(offset + chunkSize, bytes.length);
    let binary = '';
    for (let i = offset; i < end; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    parts.push(btoa(binary));
  }

  return parts.join('');
}

async function ensureGithubStorageBranch(cfg: GithubConfig): Promise<void> {
  const branchRefUrl = `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/git/ref/heads/${encodeURIComponent(cfg.branch)}`;
  const checkRes = await fetch(branchRefUrl, { headers: githubHeaders(cfg.token) });
  if (checkRes.ok) return;

  if (checkRes.status !== 404) {
    const detail = await checkRes.text();
    throw new Error(explainGithubHttpError(checkRes.status, 'branch check', detail, cfg));
  }

  const repoRes = await fetch(`${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}`, {
    headers: githubHeaders(cfg.token),
  });
  if (!repoRes.ok) {
    const detail = await repoRes.text();
    throw new Error(explainGithubHttpError(repoRes.status, 'repository lookup', detail, cfg));
  }
  const repoData = (await repoRes.json()) as { default_branch?: string };
  const baseBranch = repoData.default_branch || 'main';

  const baseRefRes = await fetch(
    `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`,
    { headers: githubHeaders(cfg.token) },
  );
  if (!baseRefRes.ok) {
    const detail = await baseRefRes.text();
    throw new Error(explainGithubHttpError(baseRefRes.status, `base branch "${baseBranch}" lookup`, detail, cfg));
  }
  const baseRefData = (await baseRefRes.json()) as { object?: { sha?: string } };
  const baseSha = baseRefData.object?.sha;
  if (!baseSha) {
    throw new Error('Could not resolve base commit SHA on GitHub repository.');
  }

  const createRefRes = await fetch(`${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/git/refs`, {
    method: 'POST',
    headers: {
      ...githubHeaders(cfg.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ref: `refs/heads/${cfg.branch}`,
      sha: baseSha,
    }),
  });

  if (!createRefRes.ok && createRefRes.status !== 422) {
    const detail = await createRefRes.text();
    throw new Error(explainGithubHttpError(createRefRes.status, `create branch "${cfg.branch}"`, detail, cfg));
  }
}

export async function putPdfObject(
  env: Env,
  fileKey: string,
  data: ArrayBuffer,
  metadata: { title: string; level: string; subject: string; type: string },
): Promise<void> {
  if (env.BUCKET) {
    await env.BUCKET.put(fileKey, data, {
      httpMetadata: {
        contentType: 'application/pdf',
      },
      customMetadata: metadata,
    });
    return;
  }

  const cfg = getGithubConfig(env);
  if (!cfg) {
    throw new Error(getStorageStatusError(env) || 'Storage is not configured.');
  }

  await ensureGithubStorageBranch(cfg);

  const commitMessage = `chore(library): upload ${metadata.level} PDF - ${metadata.title} [skip ci]`;
  const base64Content = arrayBufferToBase64(data);
  const payload =
    '{"message":' +
    JSON.stringify(commitMessage) +
    ',"branch":' +
    JSON.stringify(cfg.branch) +
    ',"content":"' +
    base64Content +
    '"}';

  const putUrl = `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/contents/${encodeGithubPath(fileKey)}`;
  const res = await fetch(putUrl, {
    method: 'PUT',
    headers: {
      ...githubHeaders(cfg.token),
      'Content-Type': 'application/json',
    },
    body: payload,
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(explainGithubHttpError(res.status, 'PDF upload', detail, cfg));
  }
}

export async function getPdfObject(env: Env, fileKey: string): Promise<StoredPdfStream | null> {
  if (env.BUCKET) {
    const object = await env.BUCKET.get(fileKey);
    if (!object) return null;
    return {
      body: object.body as unknown as BodyInit,
      size: typeof object.size === 'number' ? object.size : undefined,
    };
  }

  const cfg = getGithubConfig(env);
  if (!cfg) {
    throw new Error(getStorageStatusError(env) || 'Storage is not configured.');
  }

  const rawUrl = `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/contents/${encodeGithubPath(fileKey)}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(rawUrl, {
    headers: githubHeaders(cfg.token, 'application/vnd.github.raw+json'),
  });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`GitHub PDF fetch failed (${res.status}): ${detail.slice(0, 200)}`);
  }

  const contentLength = res.headers.get('Content-Length');
  const parsedSize = contentLength ? Number(contentLength) : NaN;
  return {
    body: res.body as unknown as BodyInit,
    size: Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : undefined,
  };
}

export async function deletePdfObject(env: Env, fileKey: string): Promise<void> {
  if (env.BUCKET) {
    await env.BUCKET.delete(fileKey);
    return;
  }

  const cfg = getGithubConfig(env);
  if (!cfg) {
    throw new Error(getStorageStatusError(env) || 'Storage is not configured.');
  }

  const lastSlash = fileKey.lastIndexOf('/');
  const parentDir = lastSlash > 0 ? fileKey.slice(0, lastSlash) : '';
  const listUrl = `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/contents/${encodeGithubPath(parentDir)}?ref=${encodeURIComponent(cfg.branch)}`;

  const listRes = await fetch(listUrl, { headers: githubHeaders(cfg.token) });
  if (listRes.status === 404) {
    return;
  }
  if (!listRes.ok) {
    const detail = await listRes.text();
    throw new Error(`GitHub directory lookup failed (${listRes.status}): ${detail.slice(0, 200)}`);
  }

  const entries = (await listRes.json()) as Array<{ path?: string; sha?: string }>;
  const target = Array.isArray(entries)
    ? entries.find((entry) => entry.path === fileKey)
    : undefined;
  if (!target?.sha) {
    return;
  }

  const deleteUrl = `${GITHUB_API_BASE}/repos/${cfg.owner}/${cfg.repo}/contents/${encodeGithubPath(fileKey)}`;
  const deleteRes = await fetch(deleteUrl, {
    method: 'DELETE',
    headers: {
      ...githubHeaders(cfg.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: `chore(library): delete ${fileKey} [skip ci]`,
      sha: target.sha,
      branch: cfg.branch,
    }),
  });

  if (!deleteRes.ok && deleteRes.status !== 404) {
    const detail = await deleteRes.text();
    throw new Error(`GitHub PDF delete failed (${deleteRes.status}): ${detail.slice(0, 200)}`);
  }
}
