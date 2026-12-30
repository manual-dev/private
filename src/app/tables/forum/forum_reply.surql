DEFINE TABLE IF NOT EXISTS forum_reply SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS thread ON forum_reply TYPE record<forum_thread>;
DEFINE FIELD IF NOT EXISTS author ON forum_reply TYPE record<user>;
DEFINE FIELD IF NOT EXISTS parent ON forum_reply TYPE option<record<forum_reply>>;
DEFINE FIELD IF NOT EXISTS body ON forum_reply TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS paragraphs ON forum_reply TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS is_solution ON forum_reply TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS votes ON forum_reply TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS sort_order ON forum_reply TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON forum_reply TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS forum_reply_thread_idx ON forum_reply FIELDS thread, created_at;
DEFINE INDEX IF NOT EXISTS forum_reply_author_idx ON forum_reply FIELDS author, created_at;
DEFINE INDEX IF NOT EXISTS forum_reply_solution_idx ON forum_reply FIELDS thread, is_solution;

-- Maintain denormalized forum_thread.reply_count atomically.
DEFINE EVENT IF NOT EXISTS forum_reply_created ON TABLE forum_reply WHEN $event = 'CREATE' THEN {
  UPDATE $after.thread SET reply_count += 1, updated_at = time::now();
};
DEFINE EVENT IF NOT EXISTS forum_reply_deleted ON TABLE forum_reply WHEN $event = 'DELETE' THEN {
  UPDATE $before.thread SET reply_count = math::max([0, reply_count - 1]);
};
