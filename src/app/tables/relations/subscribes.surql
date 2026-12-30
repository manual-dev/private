DEFINE TABLE IF NOT EXISTS subscribes TYPE RELATION
  IN user
  OUT forum_thread | chat_channel | hangout_room | wiki_page | event | blog_post | social_post | marketplace_listing
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, update, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON subscribes TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS subscribes_pair_idx ON subscribes FIELDS in, out UNIQUE;
