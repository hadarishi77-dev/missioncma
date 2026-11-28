import type { MaterialRecord, MaterialType, StudyLevel } from '../types/cma';

export interface MaterialFilters {
  level?: StudyLevel | '';
  subject?: string;
  type?: MaterialType | '';
  q?: string;
}

export async function fetchMaterials(filters: MaterialFilters = {}): Promise<MaterialRecord[]> {
  const params = new URLSearchParams();
  if (filters.level) params.set('level', filters.level);
  if (filters.subject) params.set('subject', filters.subject);
  if (filters.type) params.set('type', filters.type);
  if (filters.q) params.set('q', filters.q);

  const query = params.toString();
  const res = await fetch(`/api/materials${query ? `?${query}` : ''}`);
  if (!res.ok) {
    throw new Error('Failed to load study materials.');
  }
  const data = (await res.json()) as { materials?: MaterialRecord[] };
  return data.materials ?? [];
}

export interface AuthSessionState {
  authenticated: boolean;
  needsSetup?: boolean;
  runtime?: string;
}

export async function fetchAuthSession(): Promise<AuthSessionState> {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (!res.ok) {
    return { authenticated: false };
  }
  return (await res.json()) as AuthSessionState;
}

export async function loginAdmin(password: string): Promise<void> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Sign in failed.');
  }
}

export async function setupInitialAdminPassword(password: string): Promise<void> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to set initial admin password.');
  }
}

export async function logoutAdmin(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function uploadMaterial(formData: FormData): Promise<MaterialRecord> {
  const res = await fetch('/api/materials', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  const data = (await res.json().catch(() => ({}))) as {
    material?: MaterialRecord;
    error?: string;
    detail?: string;
  };
  if (!res.ok || !data.material) {
    const msg = data.detail ? `${data.error || 'Upload failed.'} ${data.detail}` : data.error || 'Upload failed.';
    throw new Error(msg);
  }
  return data.material;
}

export async function updateMaterial(
  id: string,
  payload: { title: string; level: StudyLevel; subject: string; type: MaterialType },
): Promise<MaterialRecord> {
  const res = await fetch(`/api/materials/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    material?: MaterialRecord;
    error?: string;
    detail?: string;
  };
  if (!res.ok || !data.material) {
    const msg = data.detail ? `${data.error || 'Update failed.'} ${data.detail}` : data.error || 'Update failed.';
    throw new Error(msg);
  }
  return data.material;
}

export async function deleteMaterial(id: string): Promise<void> {
  const res = await fetch(`/api/materials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; detail?: string };
  if (!res.ok) {
    const msg = data.detail ? `${data.error || 'Delete failed.'} ${data.detail}` : data.error || 'Delete failed.';
    throw new Error(msg);
  }
}

export async function submitDoubtInquiry(payload: {
  name: string;
  email: string;
  level: string;
  topic: string;
  message: string;
}): Promise<void> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not submit inquiry.');
  }
}

export function getMaterialFileUrl(id: string, download = false): string {
  return `/api/materials/${encodeURIComponent(id)}/file${download ? '?download=1' : ''}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export interface IcmaiNewsItem {
  id: string;
  title: string;
  date: string;
  category: 'Student Update' | 'ICMAI News';
  url: string;
  isPdf: boolean;
}

export interface IcmaiNewsResponse {
  source: 'live' | 'fallback';
  fetchedAt: string;
  officialPortalUrl: string;
  items: IcmaiNewsItem[];
}

export async function fetchIcmaiNews(refresh = false): Promise<IcmaiNewsResponse> {
  const res = await fetch(`/api/icmai-news${refresh ? '?refresh=1' : ''}`);
  if (!res.ok) {
    throw new Error('Unable to load ICMAI official updates.');
  }
  return (await res.json()) as IcmaiNewsResponse;
}

