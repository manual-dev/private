DEFINE TABLE IF NOT EXISTS notification SCHEMAFULL
  PERMISSIONS
    FOR select WHERE recipient = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE recipient = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS recipient ON notification TYPE record<user>;
DEFINE FIELD IF NOT EXISTS actor ON notification TYPE option<record<user>>;
DEFINE FIELD IF NOT EXISTS kind ON notification TYPE string DEFAULT 'mention';
DEFINE FIELD IF NOT EXISTS title ON notification TYPE string;
DEFINE FIELD IF NOT EXISTS href ON notification TYPE string DEFAULT '/';
DEFINE FIELD IF NOT EXISTS read ON notification TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS created_at ON notification TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS notification_recipient_idx ON notification FIELDS recipient, created_at;
DEFINE INDEX IF NOT EXISTS notification_unread_idx ON notification FIELDS recipient, read;
