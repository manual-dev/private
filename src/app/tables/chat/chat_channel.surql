DEFINE TABLE IF NOT EXISTS chat_channel SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS slug ON chat_channel TYPE string;
DEFINE FIELD IF NOT EXISTS name ON chat_channel TYPE string;
DEFINE FIELD IF NOT EXISTS topic ON chat_channel TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS kind ON chat_channel TYPE string DEFAULT 'channel'
  ASSERT $value IN ['channel', 'dm', 'public', 'private'];
DEFINE FIELD IF NOT EXISTS member_id ON chat_channel TYPE option<record<user>>;
DEFINE FIELD IF NOT EXISTS typing_text ON chat_channel TYPE option<string>;
DEFINE FIELD IF NOT EXISTS live_huddle_count ON chat_channel TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS date_label ON chat_channel TYPE string DEFAULT 'Today';
DEFINE FIELD IF NOT EXISTS sort_order ON chat_channel TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON chat_channel TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS chat_channel_slug_idx ON chat_channel FIELDS slug UNIQUE;
DEFINE INDEX IF NOT EXISTS chat_channel_order_idx ON chat_channel FIELDS sort_order;
