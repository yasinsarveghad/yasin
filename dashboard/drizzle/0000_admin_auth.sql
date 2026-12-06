CREATE TABLE admin_owner (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  owner_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  password_salt TEXT NOT NULL CHECK (length(password_salt) = 32),
  password_hash TEXT NOT NULL CHECK (length(password_hash) = 64),
  password_algorithm TEXT NOT NULL,
  credential_version INTEGER NOT NULL DEFAULT 1 CHECK (credential_version > 0)
);
--> statement-breakpoint
CREATE TABLE admin_session (
  token_hash TEXT PRIMARY KEY NOT NULL CHECK (length(token_hash) = 64),
  owner_id TEXT NOT NULL REFERENCES admin_owner(owner_id) ON DELETE CASCADE,
  credential_version INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX admin_session_owner_expiry ON admin_session (owner_id, expires_at);
--> statement-breakpoint
CREATE TABLE admin_auth_attempt (
  owner_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('setup', 'login', 'password')),
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  reset_at INTEGER NOT NULL,
  PRIMARY KEY (owner_id, action)
);
