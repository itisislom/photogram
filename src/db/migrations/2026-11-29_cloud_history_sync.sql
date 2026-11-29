CREATE TABLE IF NOT EXISTS e2ee_history_keys (
  user_id         INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  wrapped_key_b64 TEXT    NOT NULL,
  iv_b64          TEXT    NOT NULL,
  kdf_salt_b64    TEXT    NOT NULL,
  kdf_iterations  INTEGER NOT NULL DEFAULT 310000,
  key_version     INTEGER NOT NULL DEFAULT 1,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS message_history_copies (
  message_id      INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  key_version     INTEGER NOT NULL DEFAULT 1,
  edit_version    INTEGER NOT NULL DEFAULT 0,
  iv_b64          TEXT    NOT NULL,
  ciphertext_b64  TEXT    NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (message_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_msg_history_copies_user_conv
  ON message_history_copies(user_id, conversation_id, message_id DESC);
