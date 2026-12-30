DEFINE TABLE IF NOT EXISTS member_of TYPE RELATION IN user OUT chat_channel
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS role ON member_of TYPE string DEFAULT 'member'
  ASSERT $value IN ['owner', 'moderator', 'member'];
DEFINE FIELD IF NOT EXISTS last_read_at ON member_of TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS created_at ON member_of TYPE datetime DEFAULT time::now();
DEFINE INDEX IF NOT EXISTS member_of_pair_idx ON member_of FIELDS in, out UNIQUE;
