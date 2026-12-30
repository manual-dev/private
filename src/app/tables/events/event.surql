DEFINE TABLE IF NOT EXISTS event SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND host = $auth.id
    FOR update, delete WHERE (host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS host ON event TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS title ON event TYPE string;
DEFINE FIELD IF NOT EXISTS description ON event TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS format ON event TYPE string DEFAULT 'virtual'
  ASSERT $value IN ['virtual', 'physical', 'hybrid'];
DEFINE FIELD IF NOT EXISTS topic ON event TYPE string DEFAULT 'community';
DEFINE FIELD IF NOT EXISTS starts_at ON event TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS ends_at ON event TYPE option<datetime>;
DEFINE FIELD IF NOT EXISTS duration_min ON event TYPE int DEFAULT 60;
DEFINE FIELD IF NOT EXISTS city ON event TYPE option<string>;
DEFINE FIELD IF NOT EXISTS venue ON event TYPE option<string>;
DEFINE FIELD IF NOT EXISTS platform ON event TYPE option<string>;
DEFINE FIELD IF NOT EXISTS lat ON event TYPE option<float>;
DEFINE FIELD IF NOT EXISTS lng ON event TYPE option<float>;
DEFINE FIELD IF NOT EXISTS capacity ON event TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS going_count ON event TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS price ON event TYPE string DEFAULT 'Free';
DEFINE FIELD IF NOT EXISTS access ON event TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS image ON event TYPE string DEFAULT ''
  ASSERT $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS run_of_show ON event TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON event TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS event_starts_idx ON event FIELDS starts_at;
DEFINE INDEX IF NOT EXISTS event_host_idx ON event FIELDS host, starts_at;
DEFINE INDEX IF NOT EXISTS event_format_idx ON event FIELDS format, starts_at;
DEFINE INDEX IF NOT EXISTS event_title_ft ON event FIELDS title FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS event_desc_ft ON event FIELDS description FULLTEXT ANALYZER search_en BM25;
