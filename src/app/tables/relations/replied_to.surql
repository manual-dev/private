DEFINE TABLE IF NOT EXISTS replied_to TYPE RELATION
  IN forum_reply | chat_message | social_reply | social_post | blog_comment
  OUT forum_thread | forum_reply | chat_message | social_post | blog_post
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND (in.author = $auth.id OR $auth.is_admin = true)
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON replied_to TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS replied_to_pair_idx ON replied_to FIELDS in, out UNIQUE;
DEFINE INDEX IF NOT EXISTS replied_to_out_idx ON replied_to FIELDS out;
