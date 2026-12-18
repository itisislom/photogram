ALTER TABLE users ADD COLUMN IF NOT EXISTS message_requests_policy TEXT NOT NULL DEFAULT 'always';

ALTER TABLE conversations ADD COLUMN IF NOT EXISTS request_status TEXT NOT NULL DEFAULT 'accepted';

ALTER TABLE conversations ADD COLUMN IF NOT EXISTS request_sender_id INTEGER DEFAULT NULL;
