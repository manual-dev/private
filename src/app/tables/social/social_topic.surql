DEFINE TABLE IF NOT EXISTS social_topic SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS tag ON social_topic TYPE string;
DEFINE FIELD IF NOT EXISTS category ON social_topic TYPE string DEFAULT 'General';
DEFINE FIELD IF NOT EXISTS posts ON social_topic TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS trend ON social_topic TYPE int DEFAULT 0;

DEFINE INDEX IF NOT EXISTS social_topic_tag_idx ON social_topic FIELDS tag UNIQUE;
DEFINE INDEX IF NOT EXISTS social_topic_trend_idx ON social_topic FIELDS trend;
