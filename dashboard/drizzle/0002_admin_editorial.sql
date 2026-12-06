CREATE TABLE cms_editorial (
  kind TEXT NOT NULL CHECK (kind IN ('articles','work','guides')),
  slug TEXT NOT NULL,
  draft TEXT,
  published TEXT,
  revision INTEGER NOT NULL CHECK (revision >= 0),
  updated_at TEXT NOT NULL,
  pending TEXT CHECK (pending IN ('publish','unpublish')),
  PRIMARY KEY (kind, slug)
);
