DEFINE TABLE IF NOT EXISTS upload SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND owner = $auth.id
    FOR update, delete WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS owner ON upload TYPE option<record<user>>
  REFERENCE ON DELETE UNSET
  READONLY;
DEFINE FIELD IF NOT EXISTS url ON upload TYPE string
  ASSERT string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS filename ON upload TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS mime ON upload TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS size ON upload TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON upload TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS upload_owner_idx ON upload FIELDS owner, created_at;
