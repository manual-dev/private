DEFINE TABLE IF NOT EXISTS chat_poll SCHEMAFULL
  PERMISSIONS
    FOR select WHERE message.channel.kind IN ['channel', 'public']
      OR $auth.id IN message.channel<-member_of<-user
      OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND (message.author = $auth.id OR $auth.is_admin = true)
    FOR update, delete WHERE (message.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS message ON chat_poll TYPE record<chat_message>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS question ON chat_poll TYPE string;
DEFINE FIELD IF NOT EXISTS options ON chat_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON chat_poll TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS chat_poll_message_idx ON chat_poll FIELDS message UNIQUE;
