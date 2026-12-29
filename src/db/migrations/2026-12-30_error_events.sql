CREATE TABLE IF NOT EXISTS error_events (
    fingerprint   TEXT    PRIMARY KEY,
    source        TEXT    NOT NULL,
    name          TEXT    NOT NULL,
    message       TEXT    NOT NULL DEFAULT '',
    stack         TEXT    NOT NULL DEFAULT '',
    route         TEXT    NOT NULL DEFAULT '',
    app_version   TEXT    NOT NULL DEFAULT '',
    browser       TEXT    NOT NULL DEFAULT '',
    hits          INTEGER NOT NULL DEFAULT 1,
    first_seen_at BIGINT  NOT NULL,
    last_seen_at  BIGINT  NOT NULL,
    alerted_at    BIGINT  NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_error_events_last_seen ON error_events(last_seen_at);
