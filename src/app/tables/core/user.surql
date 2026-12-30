DEFINE TABLE IF NOT EXISTS user SCHEMAFULL
  PERMISSIONS
    FOR select WHERE status = 'active' OR id = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.is_admin = true
    FOR update WHERE (id = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS email ON user TYPE string
  ASSERT string::contains($value, '@')
  PERMISSIONS
    FOR select WHERE id = $auth.id OR $auth.is_admin = true
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS password_hash ON user TYPE string DEFAULT ''
  PERMISSIONS
    FOR select, create, update NONE;
DEFINE FIELD IF NOT EXISTS name ON user TYPE string;
DEFINE FIELD IF NOT EXISTS handle ON user TYPE string
  ASSERT string::matches($value, '^@[a-z0-9_.-]{2,32}$')
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS role ON user TYPE string DEFAULT 'Member'
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS avatar ON user TYPE string DEFAULT ''
  ASSERT $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS banner ON user TYPE string DEFAULT ''
  ASSERT $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS bio ON user TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS location ON user TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS tz ON user TYPE string DEFAULT 'UTC';
DEFINE FIELD IF NOT EXISTS joined ON user TYPE string DEFAULT ''
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS website ON user TYPE option<string>
  ASSERT $value == NONE OR $value == '' OR string::starts_with($value, 'https://') OR string::starts_with($value, 'http://') OR (string::starts_with($value, '/') AND !string::starts_with($value, '//'));
DEFINE FIELD IF NOT EXISTS response_time ON user TYPE string DEFAULT ''
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS completed ON user TYPE int DEFAULT 0
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS online ON user TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS presence ON user TYPE string DEFAULT 'Active'
  ASSERT $value IN ['Active', 'Deep focus', 'In a huddle', 'Away'];
DEFINE FIELD IF NOT EXISTS mood ON user TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS illustrated ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS show_in_directory ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS show_city ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS auto_veil_spoilers ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS read_receipts ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS notify_mentions ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS notify_events ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS notify_wiki ON user TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS verified ON user TYPE bool DEFAULT false
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS is_admin ON user TYPE bool DEFAULT false
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS status ON user TYPE string DEFAULT 'active'
  ASSERT $value IN ['active', 'suspended', 'deleted']
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS token_version ON user TYPE int DEFAULT 1
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS created_at ON user TYPE datetime DEFAULT time::now()
  PERMISSIONS
    FOR create, update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS last_seen_at ON user TYPE option<datetime>;

DEFINE INDEX IF NOT EXISTS user_email_idx ON user FIELDS email UNIQUE;
DEFINE INDEX IF NOT EXISTS user_handle_idx ON user FIELDS handle UNIQUE;
DEFINE INDEX IF NOT EXISTS user_status_idx ON user FIELDS status;
DEFINE INDEX IF NOT EXISTS user_name_ft ON user FIELDS name FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS user_handle_ft ON user FIELDS handle FULLTEXT ANALYZER search_en BM25;
