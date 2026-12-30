DEFINE TABLE IF NOT EXISTS member_of TYPE RELATION IN user OUT chat_channel
  PERMISSIONS
    FOR select WHERE out.kind IN ['channel', 'public']
      OR in = $auth.id
      OR $auth.id IN out<-member_of<-user
      OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND (
      (in = $auth.id AND out.kind IN ['channel', 'public'] AND role = 'member')
      OR $auth.id IN (SELECT VALUE in FROM member_of WHERE out = $this.out AND role IN ['owner', 'moderator'])
      OR $auth.is_admin = true
    )
    FOR update WHERE $auth.is_admin = true
      OR ($auth.status = 'active' AND $auth.id IN (SELECT VALUE in FROM member_of WHERE out = $parent.out AND role = 'owner'))
    FOR delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS role ON member_of TYPE string DEFAULT 'member'
  ASSERT $value IN ['owner', 'moderator', 'member'];
DEFINE FIELD IF NOT EXISTS created_at ON member_of TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS member_of_pair_idx ON member_of FIELDS in, out UNIQUE;
