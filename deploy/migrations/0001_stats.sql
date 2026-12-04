-- Anonymous reader counts for the book. No IP addresses, no cookies.
-- vid: random id kept in the reader's localStorage; sid: random id per browser tab.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY,
  ts INTEGER NOT NULL,          -- unix seconds
  vid TEXT NOT NULL,
  sid TEXT NOT NULL,
  type TEXT NOT NULL,           -- 'view' (book opened) or 'section' (moved to another chapter)
  section TEXT NOT NULL,        -- 'front', 'ch-1' .. 'ch-23', 'appendix', 'appendix-2'
  lang TEXT NOT NULL,           -- 'en' or 'vi'
  country TEXT,
  device TEXT,
  ref TEXT                      -- referrer host, on 'view' only
);
CREATE INDEX IF NOT EXISTS events_ts ON events(ts);

-- One row per open tab, refreshed every 30 seconds while the page is visible.
CREATE TABLE IF NOT EXISTS presence (
  sid TEXT PRIMARY KEY,
  vid TEXT NOT NULL,
  section TEXT NOT NULL,
  lang TEXT NOT NULL,
  country TEXT,
  device TEXT,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS presence_last ON presence(last_seen);
