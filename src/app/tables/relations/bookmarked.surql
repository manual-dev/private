DEFINE TABLE IF NOT EXISTS bookmarked TYPE RELATION
  IN user
  OUT forum_thread | chat_message | blog_post | social_post | event | hangout_room | marketplace_listing | wiki_page
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON bookmarked TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS bookmarked_pair_idx ON bookmarked FIELDS in, out UNIQUE;
