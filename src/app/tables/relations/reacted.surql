DEFINE TABLE IF NOT EXISTS reacted TYPE RELATION
  IN user
  OUT forum_thread | forum_reply | chat_message | blog_post | blog_comment | social_post | hangout_message
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS emoji ON reacted TYPE string;
DEFINE FIELD IF NOT EXISTS created_at ON reacted TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS reacted_key_idx ON reacted FIELDS in, out, emoji UNIQUE;
DEFINE INDEX IF NOT EXISTS reacted_out_idx ON reacted FIELDS out, emoji;
