DEFINE TABLE IF NOT EXISTS admin_setting_section SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS key ON admin_setting_section TYPE string;
DEFINE FIELD IF NOT EXISTS title ON admin_setting_section TYPE string;
DEFINE FIELD IF NOT EXISTS subtitle ON admin_setting_section TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS icon ON admin_setting_section TYPE string DEFAULT 'gear';
DEFINE FIELD IF NOT EXISTS sort_order ON admin_setting_section TYPE int DEFAULT 0;

DEFINE INDEX IF NOT EXISTS admin_setting_section_key_idx ON admin_setting_section FIELDS key UNIQUE;
DEFINE INDEX IF NOT EXISTS admin_setting_section_order_idx ON admin_setting_section FIELDS sort_order;
