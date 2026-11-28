import type { D1Database, R2Bucket } from '@cloudflare/workers-types';

export interface Env {
  DB?: D1Database;
  BUCKET?: R2Bucket;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
}

export type StudyLevel = 'Foundation' | 'Intermediate' | 'Final';
export type MaterialType = 'Notes' | 'RTP' | 'MTP' | 'Past Paper';

export interface MaterialRecord {
  id: string;
  title: string;
  level: StudyLevel;
  subject: string;
  type: MaterialType;
  file_key: string;
  file_name: string;
  file_size: number;
  created_at: string;
  updated_at: string;
}

export const VALID_LEVELS: readonly StudyLevel[] = ['Foundation', 'Intermediate', 'Final'];
export const VALID_TYPES: readonly MaterialType[] = ['Notes', 'RTP', 'MTP', 'Past Paper'];
export const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB
