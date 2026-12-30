DEFINE TABLE IF NOT EXISTS admin_setting SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS key ON admin_setting TYPE string;
DEFINE FIELD IF NOT EXISTS value ON admin_setting TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS section ON admin_setting TYPE string DEFAULT 'general';
DEFINE FIELD IF NOT EXISTS group_label ON admin_setting TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS label ON admin_setting TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS description ON admin_setting TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS input_type ON admin_setting TYPE string DEFAULT 'text'
  ASSERT $value IN ['text', 'textarea', 'email', 'url', 'number', 'select', 'toggle'];
DEFINE FIELD IF NOT EXISTS options ON admin_setting TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS placeholder ON admin_setting TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS icon ON admin_setting TYPE string DEFAULT 'sliders-horizontal';
DEFINE FIELD IF NOT EXISTS min_val ON admin_setting TYPE option<int>;
DEFINE FIELD IF NOT EXISTS max_val ON admin_setting TYPE option<int>;
DEFINE FIELD IF NOT EXISTS is_required ON admin_setting TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS sort_order ON admin_setting TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS updated_at ON admin_setting TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS updated_by ON admin_setting TYPE option<record<user>>
  REFERENCE ON DELETE UNSET;

DEFINE INDEX IF NOT EXISTS admin_setting_key_idx ON admin_setting FIELDS key UNIQUE;
DEFINE INDEX IF NOT EXISTS admin_setting_section_idx ON admin_setting FIELDS section, sort_order;
DEFINE INDEX IF NOT EXISTS admin_setting_label_ft ON admin_setting FIELDS label FULLTEXT ANALYZER search_en BM25;
