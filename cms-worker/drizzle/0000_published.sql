CREATE TABLE cms_published (
  kind TEXT NOT NULL CHECK (kind IN ('products', 'services', 'pages')),
  slug TEXT NOT NULL,
  data TEXT CHECK (data IS NULL OR json_valid(data)),
  revision INTEGER NOT NULL CHECK (revision > 0),
  PRIMARY KEY (kind, slug)
);
