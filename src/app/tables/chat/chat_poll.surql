DEFINE TABLE IF NOT EXISTS chat_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS message ON chat_poll TYPE record<chat_message>;
DEFINE FIELD IF NOT EXISTS question ON chat_poll TYPE string;
DEFINE FIELD IF NOT EXISTS options ON chat_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON chat_poll TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS chat_poll_message_idx ON chat_poll FIELDS message UNIQUE;
