CREATE TABLE cms_records (
  kind TEXT NOT NULL CHECK (kind IN ('products','services','pages')),
  slug TEXT NOT NULL,
  draft TEXT,
  published TEXT,
  revision INTEGER NOT NULL CHECK (revision >= 0),
  updated_at TEXT NOT NULL,
  pending TEXT CHECK (pending IN ('publish','unpublish')),
  PRIMARY KEY (kind, slug)
);
--> statement-breakpoint
CREATE TABLE cms_media (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  created_at TEXT NOT NULL
);
