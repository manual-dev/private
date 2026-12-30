DEFINE TABLE IF NOT EXISTS mentions TYPE RELATION
  IN forum_thread | forum_reply | chat_message | blog_post | social_post | social_reply
  OUT user
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON mentions TYPE datetime DEFAULT time::now();
DEFINE INDEX IF NOT EXISTS mentions_pair_idx ON mentions FIELDS in, out UNIQUE;
DEFINE INDEX IF NOT EXISTS mentions_out_idx ON mentions FIELDS out, created_at;
