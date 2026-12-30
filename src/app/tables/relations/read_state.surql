DEFINE TABLE IF NOT EXISTS read_state TYPE RELATION
  IN user
  OUT forum_thread | chat_channel
  PERMISSIONS
    FOR select, create, update, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS last_read_at ON read_state TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS read_state_pair_idx ON read_state FIELDS in, out UNIQUE;
