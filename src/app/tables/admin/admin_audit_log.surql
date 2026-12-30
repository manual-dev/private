DEFINE TABLE IF NOT EXISTS admin_audit_log SCHEMAFULL
  PERMISSIONS
    FOR select, create WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS actor ON admin_audit_log TYPE option<record<user>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS actor_name ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS actor_handle ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS action ON admin_audit_log TYPE string;
DEFINE FIELD IF NOT EXISTS category ON admin_audit_log TYPE string DEFAULT 'settings';
DEFINE FIELD IF NOT EXISTS target_type ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS target_id ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS target_label ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS summary ON admin_audit_log TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS metadata ON admin_audit_log TYPE object FLEXIBLE DEFAULT {};
DEFINE FIELD IF NOT EXISTS created_at ON admin_audit_log TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit_log FIELDS created_at;
DEFINE INDEX IF NOT EXISTS admin_audit_category_idx ON admin_audit_log FIELDS category, created_at;
