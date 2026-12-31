DEFINE TABLE IF NOT EXISTS admin_config SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS site_name ON admin_config TYPE string DEFAULT 'Hearth Community';
DEFINE FIELD IF NOT EXISTS site_tagline ON admin_config TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS site_description ON admin_config TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS support_email ON admin_config TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS default_timezone ON admin_config TYPE string DEFAULT 'UTC';
DEFINE FIELD IF NOT EXISTS maintenance_mode ON admin_config TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS maintenance_message ON admin_config TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS allow_registration ON admin_config TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS require_invite_code ON admin_config TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS default_role ON admin_config TYPE string DEFAULT 'Member';
DEFINE FIELD IF NOT EXISTS min_password_length ON admin_config TYPE int DEFAULT 8
  ASSERT $value >= 6 AND $value <= 64;
DEFINE FIELD IF NOT EXISTS session_ttl_days ON admin_config TYPE int DEFAULT 30
  ASSERT $value >= 1 AND $value <= 365;
DEFINE FIELD IF NOT EXISTS max_sessions_per_user ON admin_config TYPE int DEFAULT 5
  ASSERT $value >= 1 AND $value <= 50;
DEFINE FIELD IF NOT EXISTS allow_custom_avatars ON admin_config TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS allow_profile_banners ON admin_config TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS terms_url ON admin_config TYPE string DEFAULT ''
  ASSERT fn::is_safe_url($value, true);
DEFINE FIELD IF NOT EXISTS privacy_url ON admin_config TYPE string DEFAULT ''
  ASSERT fn::is_safe_url($value, true);
DEFINE FIELD IF NOT EXISTS code_of_conduct_url ON admin_config TYPE string DEFAULT ''
  ASSERT fn::is_safe_url($value, true);
DEFINE FIELD IF NOT EXISTS updated_at ON admin_config TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS updated_by ON admin_config TYPE option<record<user>>
  REFERENCE ON DELETE UNSET;
