-- Add WebAuthn Passkey table for Better Auth (@better-auth/passkey) (idempotent).

CREATE TABLE IF NOT EXISTS "passkey" (
  id TEXT PRIMARY KEY,
  name TEXT,
  public_key TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  credential_id TEXT NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,
  device_type TEXT NOT NULL,
  backed_up BOOLEAN NOT NULL DEFAULT FALSE,
  transports TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  aaguid TEXT
);

CREATE INDEX IF NOT EXISTS passkey_userId_idx ON "passkey"(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS passkey_credentialID_uidx ON "passkey"(credential_id);
