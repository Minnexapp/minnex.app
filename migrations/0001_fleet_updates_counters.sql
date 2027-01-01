-- Zero-IP, integer-only aggregate fleet update counters for minnex.app/updates/.
-- Stores ONLY UTC day, bounded app id, validated SemVer, bounded target enum,
-- initial install flag (0 or 1), and integer count. Zero IPs, cookies, UUIDs,
-- or raw User-Agent strings are ever recorded.

CREATE TABLE IF NOT EXISTS daily_active_checks (
  day TEXT NOT NULL,                  -- UTC YYYY-MM-DD
  app TEXT NOT NULL,
  version TEXT NOT NULL,
  target TEXT NOT NULL,
  initial_install INTEGER NOT NULL CHECK (initial_install IN (0, 1)),
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, app, version, target, initial_install)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS daily_update_transitions (
  day TEXT NOT NULL,                  -- UTC YYYY-MM-DD
  app TEXT NOT NULL,
  from_version TEXT NOT NULL,
  to_version TEXT NOT NULL,
  target TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, app, from_version, to_version, target)
) WITHOUT ROWID;
