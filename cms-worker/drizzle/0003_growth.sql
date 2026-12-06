ALTER TABLE cms_operations ADD COLUMN payment_received TEXT CHECK (payment_received IS NULL OR json_valid(payment_received));
--> statement-breakpoint
ALTER TABLE cms_operations ADD COLUMN outcome_reason TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE TABLE cms_growth_dedupe (
  fingerprint TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('view', 'start', 'zero-search')),
  target TEXT NOT NULL,
  source TEXT NOT NULL,
  device TEXT NOT NULL,
  locale TEXT NOT NULL
) WITHOUT ROWID;
--> statement-breakpoint
CREATE INDEX cms_growth_dedupe_day ON cms_growth_dedupe (day);
--> statement-breakpoint
CREATE TABLE cms_growth_daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('view', 'start', 'zero-search')),
  target TEXT NOT NULL,
  source TEXT NOT NULL,
  device TEXT NOT NULL,
  locale TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total > 0),
  PRIMARY KEY (day, event, target, source, device, locale)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TABLE cms_growth_volume (
  day TEXT PRIMARY KEY NOT NULL,
  total INTEGER NOT NULL CHECK (total > 0)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TRIGGER cms_growth_rollup AFTER INSERT ON cms_growth_dedupe
BEGIN
  DELETE FROM cms_growth_dedupe WHERE day < date(NEW.day, '-1 day')
    AND NOT EXISTS (SELECT 1 FROM cms_growth_volume WHERE day = NEW.day);
  DELETE FROM cms_growth_daily WHERE day < date(NEW.day, '-89 days')
    AND NOT EXISTS (SELECT 1 FROM cms_growth_volume WHERE day = NEW.day);
  INSERT INTO cms_growth_daily (day, event, target, source, device, locale, total)
  VALUES (NEW.day, NEW.event, NEW.target, NEW.source, NEW.device, NEW.locale, 1)
  ON CONFLICT (day, event, target, source, device, locale) DO UPDATE SET total = total + 1;
  INSERT INTO cms_growth_volume (day, total) VALUES (NEW.day, 1)
  ON CONFLICT (day) DO UPDATE SET total = total + 1;
END;
