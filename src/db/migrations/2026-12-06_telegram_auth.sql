ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_id TEXT DEFAULT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_telegram_id
  ON users (telegram_id)
  WHERE telegram_id IS NOT NULL;
