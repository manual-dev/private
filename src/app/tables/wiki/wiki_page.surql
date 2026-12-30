DEFINE TABLE IF NOT EXISTS wiki_page SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update WHERE $auth.status = 'active' OR $auth.is_admin = true
    FOR delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS slug ON wiki_page TYPE string;
DEFINE FIELD IF NOT EXISTS title ON wiki_page TYPE string;
DEFINE FIELD IF NOT EXISTS folder ON wiki_page TYPE string DEFAULT 'Start Here';
DEFINE FIELD IF NOT EXISTS author ON wiki_page TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS body ON wiki_page TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS status ON wiki_page TYPE string DEFAULT 'verified'
  ASSERT $value IN ['verified', 'stale', 'draft'];
DEFINE FIELD IF NOT EXISTS pinned ON wiki_page TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS banner ON wiki_page TYPE string DEFAULT ''
  ASSERT $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS is_custom ON wiki_page TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS rev ON wiki_page TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS updated_at ON wiki_page TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS created_at ON wiki_page TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS wiki_page_slug_idx ON wiki_page FIELDS slug UNIQUE;
DEFINE INDEX IF NOT EXISTS wiki_page_updated_idx ON wiki_page FIELDS updated_at;
DEFINE INDEX IF NOT EXISTS wiki_page_status_idx ON wiki_page FIELDS status, updated_at;
DEFINE INDEX IF NOT EXISTS wiki_page_title_ft ON wiki_page FIELDS title FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS wiki_page_body_ft ON wiki_page FIELDS body FULLTEXT ANALYZER search_en BM25;
