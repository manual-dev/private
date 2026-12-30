DEFINE TABLE IF NOT EXISTS social_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND (post.author = $auth.id OR $auth.is_admin = true)
    FOR update, delete WHERE (post.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS post ON social_poll TYPE record<social_post>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS question ON social_poll TYPE string;
DEFINE FIELD IF NOT EXISTS closes_in ON social_poll TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS options ON social_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON social_poll TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS social_poll_post_idx ON social_poll FIELDS post UNIQUE;
