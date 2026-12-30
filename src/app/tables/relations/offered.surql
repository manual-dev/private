DEFINE TABLE IF NOT EXISTS offered TYPE RELATION IN user OUT marketplace_listing
  PERMISSIONS
    FOR select WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true
    FOR create WHERE in = $auth.id
    FOR update WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true
    FOR delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS amount ON offered TYPE float DEFAULT 0;
DEFINE FIELD IF NOT EXISTS message ON offered TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS status ON offered TYPE string DEFAULT 'pending'
  ASSERT $value IN ['pending', 'accepted', 'declined', 'withdrawn'];
DEFINE FIELD IF NOT EXISTS created_at ON offered TYPE datetime DEFAULT time::now();
DEFINE INDEX IF NOT EXISTS offered_out_idx ON offered FIELDS out, created_at;
