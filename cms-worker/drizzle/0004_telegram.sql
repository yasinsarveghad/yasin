CREATE TABLE cms_telegram_recipient (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  bot_id TEXT NOT NULL,
  chat_id TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE cms_telegram_outbox (
  operation_id TEXT PRIMARY KEY REFERENCES cms_operations(id) ON DELETE CASCADE,
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at INTEGER NOT NULL DEFAULT 0,
  lease TEXT
);
--> statement-breakpoint
CREATE INDEX cms_telegram_outbox_available ON cms_telegram_outbox (available_at, operation_id);
--> statement-breakpoint
CREATE TRIGGER cms_telegram_queue_intake AFTER INSERT ON cms_operations
WHEN NEW.idempotency_key LIKE 'public:%' AND EXISTS (SELECT 1 FROM cms_telegram_recipient WHERE singleton = 1)
BEGIN
  INSERT INTO cms_telegram_outbox (operation_id) VALUES (NEW.id);
END;
