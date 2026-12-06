CREATE TABLE cms_editorial_published (
  kind TEXT NOT NULL CHECK (kind IN ('articles', 'work', 'guides')),
  slug TEXT NOT NULL,
  data TEXT CHECK (data IS NULL OR json_valid(data)),
  revision INTEGER NOT NULL CHECK (revision > 0),
  PRIMARY KEY (kind, slug)
);
