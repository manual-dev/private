DEFINE TABLE IF NOT EXISTS social_post SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS author ON social_post TYPE record<user>;
DEFINE FIELD IF NOT EXISTS body ON social_post TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS is_arrival ON social_post TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS pinned ON social_post TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS reposted_by ON social_post TYPE option<record<user>>;
DEFINE FIELD IF NOT EXISTS likes ON social_post TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS reposts ON social_post TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS reply_count ON social_post TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS photos ON social_post TYPE option<array<object>> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS swatches ON social_post TYPE option<array<object>> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS code ON social_post TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS poll ON social_post TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS quote ON social_post TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS link ON social_post TYPE option<object> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS thread_notes ON social_post TYPE option<array<object>> FLEXIBLE;
DEFINE FIELD IF NOT EXISTS sort_order ON social_post TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON social_post TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS social_post_created_idx ON social_post FIELDS created_at;
DEFINE INDEX IF NOT EXISTS social_post_author_idx ON social_post FIELDS author, created_at;
DEFINE INDEX IF NOT EXISTS social_post_order_idx ON social_post FIELDS is_arrival, sort_order, created_at;
