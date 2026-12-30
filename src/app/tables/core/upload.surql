DEFINE TABLE IF NOT EXISTS upload SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.id != NONE;

DEFINE FIELD IF NOT EXISTS owner ON upload TYPE option<record<user>>;
DEFINE FIELD IF NOT EXISTS url ON upload TYPE string;
DEFINE FIELD IF NOT EXISTS filename ON upload TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS mime ON upload TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS size ON upload TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON upload TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS upload_owner_idx ON upload FIELDS owner, created_at;
