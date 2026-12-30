DEFINE TABLE IF NOT EXISTS auth_session SCHEMAFULL
  PERMISSIONS
    FOR select WHERE user = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active'
      AND user = $auth.id
      AND revoked_at = NONE
      AND token_version = $auth.token_version
      AND expires_at > time::now()
    FOR update WHERE user = $auth.id OR $auth.is_admin = true
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS user ON auth_session TYPE record<user>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS jti ON auth_session TYPE string
  ASSERT string::len($value) >= 8
  READONLY;
DEFINE FIELD IF NOT EXISTS token_version ON auth_session TYPE int DEFAULT 1
  READONLY;
DEFINE FIELD IF NOT EXISTS label ON auth_session TYPE string DEFAULT 'Web session'
  READONLY;
DEFINE FIELD IF NOT EXISTS created_at ON auth_session TYPE datetime DEFAULT time::now()
  READONLY;
DEFINE FIELD IF NOT EXISTS expires_at ON auth_session TYPE datetime
  READONLY;
DEFINE FIELD IF NOT EXISTS revoked_at ON auth_session TYPE option<datetime>
  VALUE IF $before != NONE { $before } ELSE { $value };

DEFINE INDEX IF NOT EXISTS auth_session_jti_idx ON auth_session FIELDS jti UNIQUE;
DEFINE INDEX IF NOT EXISTS auth_session_user_idx ON auth_session FIELDS user, revoked_at, expires_at;
DEFINE INDEX IF NOT EXISTS auth_session_expires_idx ON auth_session FIELDS expires_at;
