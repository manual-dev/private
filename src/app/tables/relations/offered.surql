DEFINE TABLE IF NOT EXISTS offered TYPE RELATION IN user OUT marketplace_listing
  PERMISSIONS
    FOR select WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.status = 'active' AND in = $auth.id AND status = 'pending'
    FOR update WHERE $auth.status = 'active' AND (in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true)
    FOR delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS amount ON offered TYPE float DEFAULT 0
  ASSERT $value >= 0
  PERMISSIONS
    FOR update WHERE (in = $auth.id AND status = 'pending') OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS message ON offered TYPE string DEFAULT ''
  PERMISSIONS
    FOR update WHERE (in = $auth.id AND status = 'pending') OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS status ON offered TYPE string DEFAULT 'pending'
  ASSERT $value IN ['pending', 'accepted', 'declined', 'withdrawn']
  PERMISSIONS
    FOR update WHERE (out.seller = $auth.id AND $value IN ['accepted', 'declined'])
      OR (in = $auth.id AND $value = 'withdrawn')
      OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS created_at ON offered TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS offered_out_idx ON offered FIELDS out, created_at;
