CREATE TABLE cms_site_settings (
  name TEXT PRIMARY KEY CHECK (name IN ('socials', 'kai')),
  revision INTEGER NOT NULL CHECK (revision > 0),
  data TEXT NOT NULL CHECK (json_valid(data))
);
--> statement-breakpoint
CREATE TABLE cms_kai_rate (
  id TEXT PRIMARY KEY,
  bucket TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX cms_kai_rate_recent ON cms_kai_rate (created_at);
--> statement-breakpoint
CREATE INDEX cms_kai_rate_bucket ON cms_kai_rate (bucket, created_at);
