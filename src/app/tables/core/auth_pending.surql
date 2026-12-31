-- Single-use, short-lived marker written by SIGNUP/SIGNIN and atomically
-- consumed inside AUTHENTICATE to mint the real auth_session row bound to
-- SurrealDB's generated $token.jti. Locked to NONE for all client/user sessions.
DEFINE TABLE IF NOT EXISTS auth_pending SCHEMAFULL
  PERMISSIONS NONE;

DEFINE FIELD IF NOT EXISTS user ON auth_pending TYPE record<user>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS created_at ON auth_pending TYPE datetime DEFAULT time::now()
  READONLY;
DEFINE FIELD IF NOT EXISTS expires_at ON auth_pending TYPE datetime
  READONLY;

DEFINE INDEX IF NOT EXISTS auth_pending_user_idx ON auth_pending FIELDS user, expires_at;
