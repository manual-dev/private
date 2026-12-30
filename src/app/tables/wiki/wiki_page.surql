DEFINE TABLE IF NOT EXISTS wiki_page SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS slug ON wiki_page TYPE string;
DEFINE FIELD IF NOT EXISTS title ON wiki_page TYPE string;
DEFINE FIELD IF NOT EXISTS folder ON wiki_page TYPE string DEFAULT 'Start Here';
DEFINE FIELD IF NOT EXISTS author ON wiki_page TYPE record<user>;
DEFINE FIELD IF NOT EXISTS body ON wiki_page TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS status ON wiki_page TYPE string DEFAULT 'verified'
  ASSERT $value IN ['verified', 'stale', 'draft'];
DEFINE FIELD IF NOT EXISTS pinned ON wiki_page TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS banner ON wiki_page TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS is_custom ON wiki_page TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS rev ON wiki_page TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS updated_at ON wiki_page TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS created_at ON wiki_page TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS wiki_page_slug_idx ON wiki_page FIELDS slug UNIQUE;
DEFINE INDEX IF NOT EXISTS wiki_page_updated_idx ON wiki_page FIELDS updated_at;
DEFINE INDEX IF NOT EXISTS wiki_page_status_idx ON wiki_page FIELDS status, updated_at;
