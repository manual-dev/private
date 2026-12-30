DEFINE TABLE IF NOT EXISTS notification SCHEMAFULL
  PERMISSIONS
    FOR select WHERE recipient = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND actor = $auth.id
    FOR update, delete WHERE recipient = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS recipient ON notification TYPE record<user>
  REFERENCE ON DELETE CASCADE;
DEFINE FIELD IF NOT EXISTS actor ON notification TYPE option<record<user>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS kind ON notification TYPE string DEFAULT 'mention'
  ASSERT $value IN ['mention', 'reply', 'like', 'follow', 'event', 'wiki', 'offer', 'system'];
DEFINE FIELD IF NOT EXISTS title ON notification TYPE string;
DEFINE FIELD IF NOT EXISTS href ON notification TYPE string DEFAULT '/'
  ASSERT string::starts_with($value, '/') AND !string::starts_with($value, '//');
DEFINE FIELD IF NOT EXISTS read ON notification TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS created_at ON notification TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS notification_recipient_idx ON notification FIELDS recipient, created_at;
DEFINE INDEX IF NOT EXISTS notification_unread_idx ON notification FIELDS recipient, read;
