CREATE TABLE cms_operations_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision > 0),
  settings TEXT NOT NULL CHECK (json_valid(settings))
);
--> statement-breakpoint
CREATE TABLE cms_operations (
  id TEXT PRIMARY KEY NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  idempotency_key TEXT UNIQUE,
  fingerprint TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('message', 'product', 'service')),
  slug TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  locale TEXT NOT NULL,
  source_path TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(details)),
  answers TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(answers)),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'waiting', 'confirmed', 'in-progress', 'completed', 'cancelled', 'archived')),
  notes TEXT NOT NULL DEFAULT '',
  quote TEXT CHECK (quote IS NULL OR json_valid(quote)),
  due_date TEXT,
  payment_status TEXT NOT NULL DEFAULT 'not-applicable' CHECK (payment_status IN ('not-applicable', 'unpaid', 'pending', 'partial', 'paid', 'refunded')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision > 0)
);
--> statement-breakpoint
CREATE INDEX cms_operations_order ON cms_operations (created_at DESC, id DESC);
--> statement-breakpoint
CREATE INDEX cms_operations_status ON cms_operations (status, created_at DESC, id DESC);
--> statement-breakpoint
CREATE INDEX cms_operations_kind ON cms_operations (kind, created_at DESC, id DESC);
--> statement-breakpoint
CREATE TABLE cms_intake_rate (
  bucket TEXT NOT NULL,
  window INTEGER NOT NULL,
  total INTEGER NOT NULL CHECK (total > 0),
  PRIMARY KEY (bucket, window)
);
--> statement-breakpoint
CREATE INDEX cms_intake_rate_window ON cms_intake_rate (window);
--> statement-breakpoint
CREATE TABLE cms_operations_activity (
  operation_id TEXT NOT NULL REFERENCES cms_operations(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('created', 'updated')),
  status TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (operation_id, revision)
);
--> statement-breakpoint
CREATE TRIGGER cms_operation_created AFTER INSERT ON cms_operations
BEGIN
  INSERT INTO cms_operations_activity (operation_id, revision, event, status, payment_status, created_at)
  VALUES (NEW.id, NEW.revision, 'created', NEW.status, NEW.payment_status, NEW.created_at);
END;
--> statement-breakpoint
CREATE TRIGGER cms_operation_updated AFTER UPDATE ON cms_operations
WHEN NEW.revision > OLD.revision
BEGIN
  INSERT INTO cms_operations_activity (operation_id, revision, event, status, payment_status, created_at)
  VALUES (NEW.id, NEW.revision, 'updated', NEW.status, NEW.payment_status, NEW.updated_at);
END;
