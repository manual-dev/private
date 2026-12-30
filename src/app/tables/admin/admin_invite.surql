DEFINE TABLE IF NOT EXISTS admin_invite SCHEMAFULL
  PERMISSIONS
    FOR select, create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS code ON admin_invite TYPE string;
DEFINE FIELD IF NOT EXISTS role ON admin_invite TYPE string DEFAULT 'Member';
DEFINE FIELD IF NOT EXISTS email ON admin_invite TYPE option<string>;
DEFINE FIELD IF NOT EXISTS max_uses ON admin_invite TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS uses ON admin_invite TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS note ON admin_invite TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS expires_at ON admin_invite TYPE option<datetime>;
DEFINE FIELD IF NOT EXISTS revoked_at ON admin_invite TYPE option<datetime>;
DEFINE FIELD IF NOT EXISTS created_by ON admin_invite TYPE option<record<user>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS created_at ON admin_invite TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS admin_invite_code_idx ON admin_invite FIELDS code UNIQUE;
DEFINE INDEX IF NOT EXISTS admin_invite_created_idx ON admin_invite FIELDS created_at;
DEFINE INDEX IF NOT EXISTS admin_invite_note_ft ON admin_invite FIELDS note FULLTEXT ANALYZER search_en BM25;
