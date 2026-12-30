DEFINE TABLE IF NOT EXISTS forum_thread SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS num ON forum_thread TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS board ON forum_thread TYPE record<forum_board>;
DEFINE FIELD IF NOT EXISTS author ON forum_thread TYPE record<user>;
DEFINE FIELD IF NOT EXISTS kind ON forum_thread TYPE string DEFAULT 'discussion'
  ASSERT $value IN ['discussion', 'question', 'rfc', 'release'];
DEFINE FIELD IF NOT EXISTS title ON forum_thread TYPE string;
DEFINE FIELD IF NOT EXISTS body ON forum_thread TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS preview ON forum_thread TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS paragraphs ON forum_thread TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS pinned ON forum_thread TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS locked ON forum_thread TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS solved ON forum_thread TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS views ON forum_thread TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS votes ON forum_thread TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS reply_count ON forum_thread TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS read_min ON forum_thread TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS figure_src ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS figure_alt ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS figure_caption ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_filename ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_language ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS code_body ON forum_thread TYPE option<string>;
DEFINE FIELD IF NOT EXISTS created_at ON forum_thread TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS updated_at ON forum_thread TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS forum_thread_board_idx ON forum_thread FIELDS board, pinned, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_created_idx ON forum_thread FIELDS created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_votes_idx ON forum_thread FIELDS votes, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_author_idx ON forum_thread FIELDS author, created_at;
DEFINE INDEX IF NOT EXISTS forum_thread_solved_idx ON forum_thread FIELDS solved, created_at;
