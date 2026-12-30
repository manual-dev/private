DEFINE TABLE IF NOT EXISTS chat_message SCHEMAFULL
  PERMISSIONS
    FOR select WHERE channel.kind IN ['channel', 'public']
      OR $auth.id IN channel<-member_of<-user
      OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active'
      AND author = $auth.id
      AND (channel.kind IN ['channel', 'public'] OR $auth.id IN channel<-member_of<-user)
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS channel ON chat_message TYPE record<chat_channel>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON chat_message TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS body ON chat_message TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS kind ON chat_message TYPE string DEFAULT 'default'
  ASSERT $value IN ['default', 'decision', 'system'];
DEFINE FIELD IF NOT EXISTS decision_status ON chat_message TYPE option<string>
  ASSERT $value == NONE OR $value IN ['Agreed', 'Open'];
DEFINE FIELD IF NOT EXISTS pinned ON chat_message TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS edited ON chat_message TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS quote ON chat_message TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS media ON chat_message TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS code ON chat_message TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS file ON chat_message TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS mention_ids ON chat_message TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS sort_order ON chat_message TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON chat_message TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS chat_message_channel_idx ON chat_message FIELDS channel, sort_order, created_at;
DEFINE INDEX IF NOT EXISTS chat_message_author_idx ON chat_message FIELDS author, created_at;
DEFINE INDEX IF NOT EXISTS chat_message_pinned_idx ON chat_message FIELDS channel, pinned;
DEFINE INDEX IF NOT EXISTS chat_message_body_ft ON chat_message FIELDS body FULLTEXT ANALYZER search_en BM25;
