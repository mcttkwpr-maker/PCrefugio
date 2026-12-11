CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  interest TEXT,
  message TEXT,
  page TEXT,
  event_slug TEXT,
  workshop_slug TEXT,
  consent INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT,
  user_agent TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created
  ON contact_messages (created_at);

CREATE INDEX IF NOT EXISTS idx_contact_messages_email
  ON contact_messages (email);

CREATE INDEX IF NOT EXISTS idx_contact_messages_ip
  ON contact_messages (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  activity_type TEXT NOT NULL,
  activity_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  notes TEXT,
  consent INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'confirmed',
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (activity_type, activity_slug, email)
);

CREATE INDEX IF NOT EXISTS idx_registrations_activity
  ON registrations (activity_type, activity_slug);
