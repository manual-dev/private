DEFINE TABLE IF NOT EXISTS social_reply SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS post ON social_reply TYPE record<social_post>;
DEFINE FIELD IF NOT EXISTS author ON social_reply TYPE record<user>;
DEFINE FIELD IF NOT EXISTS body ON social_reply TYPE string;
DEFINE FIELD IF NOT EXISTS sort_order ON social_reply TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON social_reply TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS social_reply_post_idx ON social_reply FIELDS post, sort_order, created_at;
DEFINE INDEX IF NOT EXISTS social_reply_author_idx ON social_reply FIELDS author, created_at;

DEFINE EVENT IF NOT EXISTS social_reply_created ON TABLE social_reply WHEN $event = 'CREATE' THEN {
  UPDATE $after.post SET reply_count += 1;
};
DEFINE EVENT IF NOT EXISTS social_reply_deleted ON TABLE social_reply WHEN $event = 'DELETE' THEN {
  UPDATE $before.post SET reply_count = math::max([0, reply_count - 1]);
};
