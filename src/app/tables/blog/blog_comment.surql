DEFINE TABLE IF NOT EXISTS blog_comment SCHEMAFULL
  PERMISSIONS
    FOR select WHERE post.status = 'published' OR post.author = $auth.id OR author = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND author = $auth.id AND post.status = 'published'
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS post ON blog_comment TYPE record<blog_post>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON blog_comment TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS body ON blog_comment TYPE string;
DEFINE FIELD IF NOT EXISTS likes ON blog_comment TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS sort_order ON blog_comment TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON blog_comment TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS blog_comment_post_idx ON blog_comment FIELDS post, sort_order, created_at;
DEFINE INDEX IF NOT EXISTS blog_comment_author_idx ON blog_comment FIELDS author, created_at;

DEFINE EVENT IF NOT EXISTS blog_comment_created ON TABLE blog_comment WHEN $event = 'CREATE' THEN {
  UPDATE $after.post SET comment_count += 1;
};
DEFINE EVENT IF NOT EXISTS blog_comment_deleted ON TABLE blog_comment WHEN $event = 'DELETE' THEN {
  UPDATE $before.post SET comment_count = math::max([0, comment_count - 1]);
};
