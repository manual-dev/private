DEFINE TABLE IF NOT EXISTS edited TYPE RELATION IN user OUT wiki_page
  PERMISSIONS
    FOR select FULL
    FOR create WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS summary ON edited TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS rev ON edited TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS created_at ON edited TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS edited_out_idx ON edited FIELDS out, rev;
