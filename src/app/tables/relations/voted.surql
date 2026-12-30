DEFINE TABLE IF NOT EXISTS voted TYPE RELATION
  IN user
  OUT forum_thread | forum_reply | forum_poll | chat_poll | social_poll | hangout_poll | blog_post | blog_comment
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS option_id ON voted TYPE option<string>;
DEFINE FIELD IF NOT EXISTS created_at ON voted TYPE datetime DEFAULT time::now();
DEFINE INDEX IF NOT EXISTS voted_pair_idx ON voted FIELDS in, out UNIQUE;

DEFINE EVENT IF NOT EXISTS voted_created ON TABLE voted WHEN $event = 'CREATE' THEN {
  IF record::tb($after.out) = 'forum_thread' {
    UPDATE $after.out SET votes += 1;
  };
  IF record::tb($after.out) = 'forum_reply' {
    UPDATE $after.out SET votes += 1;
  };
};
DEFINE EVENT IF NOT EXISTS voted_deleted ON TABLE voted WHEN $event = 'DELETE' THEN {
  IF record::tb($before.out) = 'forum_thread' {
    UPDATE $before.out SET votes = math::max([0, votes - 1]);
  };
  IF record::tb($before.out) = 'forum_reply' {
    UPDATE $before.out SET votes = math::max([0, votes - 1]);
  };
};
