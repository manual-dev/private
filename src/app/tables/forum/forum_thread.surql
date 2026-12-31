DEFINE TABLE IF NOT EXISTS forum_thread SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS num ON forum_thread TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS board ON forum_thread TYPE record<forum_board>
  REFERENCE ON DELETE REJECT;
DEFINE FIELD IF NOT EXISTS author ON forum_thread TYPE record<user>
  DEFAULT $auth.id
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS kind ON forum_thread TYPE string DEFAULT 'discussion'
  ASSERT $value IN ['discussion', 'question', 'rfc', 'release'];
DEFINE FIELD IF NOT EXISTS title ON forum_thread TYPE string;
DEFINE FIELD IF NOT EXISTS body ON forum_thread TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS preview ON forum_thread TYPE string DEFAULT ''
  VALUE IF $value != '' { $value } ELSE { string::slice(string::replace(string::trim(body ?? ''), '\n', ' '), 0, 180) };
DEFINE FIELD IF NOT EXISTS pinned ON forum_thread TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS locked ON forum_thread TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS solved ON forum_thread TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS views ON forum_thread TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS votes ON forum_thread TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS reply_count ON forum_thread TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS read_min ON forum_thread TYPE int DEFAULT 0
  VALUE IF $value > 0 { $value } ELSE { math::max([1, <int> math::ceil(array::len(string::words(body ?? '')) / 200)]) };
DEFINE FIELD IF NOT EXISTS figure_src ON forum_thread TYPE option<string>
  ASSERT fn::is_safe_url($value, true);
DEFINE FIELD IF NOT EXISTS figure_alt ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS figure_caption ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_filename ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_language ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_body ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS created_at ON forum_thread TYPE datetime DEFAULT time::now()
  READONLY;
DEFINE FIELD IF NOT EXISTS updated_at ON forum_thread TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS forum_thread_board_idx ON forum_thread FIELDS board, pinned, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_created_idx ON forum_thread FIELDS created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_votes_idx ON forum_thread FIELDS votes, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_author_idx ON forum_thread FIELDS author, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_solved_idx ON forum_thread FIELDS solved, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_title_ft ON forum_thread FIELDS title FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS forum_thread_body_ft ON forum_thread FIELDS body FULLTEXT ANALYZER search_en BM25;
