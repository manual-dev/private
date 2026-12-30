DEFINE TABLE IF NOT EXISTS social_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS post ON social_poll TYPE record<social_post>;
DEFINE FIELD IF NOT EXISTS question ON social_poll TYPE string;
DEFINE FIELD IF NOT EXISTS closes_in ON social_poll TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS options ON social_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON social_poll TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS social_poll_post_idx ON social_poll FIELDS post UNIQUE;
