DEFINE TABLE IF NOT EXISTS voted TYPE RELATION
  IN user
  OUT forum_thread | forum_reply | forum_poll | chat_poll | social_poll | hangout_poll | blog_post | blog_comment | event_question | hangout_queue_item
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, update, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS option_id ON voted TYPE option<string>;
DEFINE FIELD IF NOT EXISTS created_at ON voted TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS voted_pair_idx ON voted FIELDS in, out UNIQUE;
DEFINE INDEX IF NOT EXISTS voted_out_opt_idx ON voted FIELDS out, option_id;

DEFINE EVENT IF NOT EXISTS voted_sync ON TABLE voted WHEN $event IN ['CREATE', 'UPDATE', 'DELETE'] THEN {
  LET $target = IF $event = 'DELETE' { $before.out } ELSE { $after.out };
  LET $tb = record::tb($target);

  IF $tb = 'forum_thread' {
    UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb = 'forum_reply' {
    UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb = 'blog_post' {
    UPDATE $target SET likes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb = 'blog_comment' {
    UPDATE $target SET likes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb = 'event_question' {
    UPDATE $target SET upvotes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb = 'hangout_queue_item' {
    UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
  } ELSE IF $tb IN ['forum_poll', 'chat_poll', 'social_poll', 'hangout_poll'] {
    LET $opts = (SELECT VALUE options FROM ONLY $target) ?? [];
    LET $next = $opts.map(|$o| {
      id: $o.id,
      label: $o.label,
      votes: count(SELECT id FROM voted WHERE out = $target AND option_id = $o.id)
    });
    UPDATE $target SET options = $next;
  };
};
