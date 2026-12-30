DEFINE TABLE IF NOT EXISTS blog_post SCHEMAFULL
  PERMISSIONS
    FOR select WHERE status = 'published' OR author = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS slug ON blog_post TYPE string;
DEFINE FIELD IF NOT EXISTS author ON blog_post TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS title ON blog_post TYPE string;
DEFINE FIELD IF NOT EXISTS excerpt ON blog_post TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS body ON blog_post TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS category ON blog_post TYPE string DEFAULT 'Engineering';
DEFINE FIELD IF NOT EXISTS status ON blog_post TYPE string DEFAULT 'published'
  ASSERT $value IN ['draft', 'published', 'archived'];
DEFINE FIELD IF NOT EXISTS featured ON blog_post TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS read_min ON blog_post TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS series ON blog_post TYPE option<record<blog_series>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS series_part ON blog_post TYPE option<int>;
DEFINE FIELD IF NOT EXISTS image ON blog_post TYPE string DEFAULT ''
  ASSERT $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS image_caption ON blog_post TYPE option<string>;
DEFINE FIELD IF NOT EXISTS alt ON blog_post TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS tags ON blog_post TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS blocks ON blog_post TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS likes ON blog_post TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS comment_count ON blog_post TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS published_at ON blog_post TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS created_at ON blog_post TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS blog_post_slug_idx ON blog_post FIELDS slug UNIQUE;
DEFINE INDEX IF NOT EXISTS blog_post_status_pub_idx ON blog_post FIELDS status, published_at;
DEFINE INDEX IF NOT EXISTS blog_post_series_idx ON blog_post FIELDS series, series_part;
DEFINE INDEX IF NOT EXISTS blog_post_author_idx ON blog_post FIELDS author, published_at;
DEFINE INDEX IF NOT EXISTS blog_post_title_ft ON blog_post FIELDS title FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS blog_post_body_ft ON blog_post FIELDS body FULLTEXT ANALYZER search_en BM25;
