DEFINE TABLE IF NOT EXISTS forum_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND (thread.author = $auth.id OR $auth.is_admin = true)
    FOR update, delete WHERE (thread.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS thread ON forum_poll TYPE record<forum_thread>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS question ON forum_poll TYPE string;
DEFINE FIELD IF NOT EXISTS status_label ON forum_poll TYPE string DEFAULT 'Open';
DEFINE FIELD IF NOT EXISTS closes_in ON forum_poll TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS options ON forum_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON forum_poll TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS forum_poll_thread_idx ON forum_poll FIELDS thread UNIQUE;
