DEFINE TABLE IF NOT EXISTS forum_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS thread ON forum_poll TYPE record<forum_thread>;
DEFINE FIELD IF NOT EXISTS question ON forum_poll TYPE string;
DEFINE FIELD IF NOT EXISTS status_label ON forum_poll TYPE string DEFAULT 'Open';
DEFINE FIELD IF NOT EXISTS closes_in ON forum_poll TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS options ON forum_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON forum_poll TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS forum_poll_thread_idx ON forum_poll FIELDS thread UNIQUE;
