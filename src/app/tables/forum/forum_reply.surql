DEFINE TABLE IF NOT EXISTS forum_reply SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id AND thread.locked = false
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS thread ON forum_reply TYPE record<forum_thread>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON forum_reply TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS parent ON forum_reply TYPE option<record<forum_reply>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS body ON forum_reply TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS is_solution ON forum_reply TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND thread.author != $auth.id { false } ELSE { $value }
  PERMISSIONS FOR update WHERE thread.author = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS votes ON forum_reply TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS sort_order ON forum_reply TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON forum_reply TYPE datetime DEFAULT time::now()
  READONLY;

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
