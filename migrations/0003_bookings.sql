-- Calls booked on /marvin/book/ (Google Meet, Zoom or WhatsApp). Additive only, safe to re-run.
--   npx wrangler d1 execute marvz-leads --remote --file=migrations/0003_bookings.sql
-- Needs 0002_rate_limits.sql (rate_buckets) as well.
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  start_utc TEXT NOT NULL,            -- ISO 8601, e.g. 2026-12-16T13:00:00.000Z
  meeting TEXT NOT NULL,              -- meet | zoom | whatsapp
  name TEXT NOT NULL, email TEXT NOT NULL, whatsapp TEXT, business TEXT,
  topics TEXT, notes TEXT, tz TEXT, lang TEXT,
  ip_hash TEXT, country TEXT,
  status TEXT NOT NULL DEFAULT 'booked' -- for you: booked, invited, done, no-show, cancelled
);
-- One live booking per slot. A cancelled row frees the slot again.
CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot ON bookings (start_utc) WHERE status != 'cancelled';
CREATE INDEX IF NOT EXISTS bookings_created ON bookings (created_at);
