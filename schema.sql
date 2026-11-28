-- Mission CMA — Cloudflare D1 Schema
-- Run locally:  npx wrangler d1 execute mission-cma-db --local --file=./schema.sql
-- Run remote:   npx wrangler d1 execute mission-cma-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS materials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('Foundation', 'Intermediate', 'Final')),
  subject TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Notes', 'RTP', 'MTP', 'Past Paper')),
  file_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_materials_level ON materials (level);
CREATE INDEX IF NOT EXISTS idx_materials_type ON materials (type);
CREATE INDEX IF NOT EXISTS idx_materials_created_at ON materials (created_at DESC);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  level TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC);
