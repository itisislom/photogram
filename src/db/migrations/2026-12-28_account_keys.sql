CREATE TABLE IF NOT EXISTS e2ee_account_keys (
    user_id                 INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    sign_pub                TEXT    NOT NULL,
    box_pub                 TEXT    NOT NULL,
    wrapped_priv_b64        TEXT    NOT NULL,
    iv_b64                  TEXT    NOT NULL,
    key_version             INTEGER NOT NULL DEFAULT 1,
    signer_device_id        INTEGER NOT NULL,
    signer_identity_key_pub TEXT    NOT NULL,
    ecdsa_signature         TEXT    NOT NULL,
    signal_signature        TEXT    NOT NULL,
    list_version            INTEGER NOT NULL DEFAULT 0,
    list_signature          TEXT    NOT NULL DEFAULT '',
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS e2ee_device_sessions (
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id   INTEGER NOT NULL,
    token_hash  TEXT    NOT NULL DEFAULT '',
    revoked_at  TEXT    NOT NULL DEFAULT '',
    PRIMARY KEY (user_id, device_id)
);
