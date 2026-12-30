DEFINE TABLE IF NOT EXISTS follows TYPE RELATION IN user OUT user
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON follows TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS follows_pair_idx ON follows FIELDS in, out UNIQUE;
