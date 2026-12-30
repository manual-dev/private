DEFINE TABLE IF NOT EXISTS links_to TYPE RELATION IN wiki_page OUT wiki_page
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE $auth.status = 'active' OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS label ON links_to TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS created_at ON links_to TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS links_to_pair_idx ON links_to FIELDS in, out UNIQUE;
