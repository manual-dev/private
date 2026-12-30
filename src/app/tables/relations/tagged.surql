DEFINE TABLE IF NOT EXISTS tagged TYPE RELATION
  IN forum_thread | blog_post | social_post | event | marketplace_listing | wiki_page
  OUT tag
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE $auth.id != NONE;

DEFINE FIELD IF NOT EXISTS created_at ON tagged TYPE datetime DEFAULT time::now();
DEFINE INDEX IF NOT EXISTS tagged_pair_idx ON tagged FIELDS in, out UNIQUE;
DEFINE INDEX IF NOT EXISTS tagged_out_idx ON tagged FIELDS out;
