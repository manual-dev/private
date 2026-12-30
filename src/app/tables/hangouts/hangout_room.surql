DEFINE TABLE IF NOT EXISTS hangout_room SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE host = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS host ON hangout_room TYPE record<user>;
DEFINE FIELD IF NOT EXISTS name ON hangout_room TYPE string;
DEFINE FIELD IF NOT EXISTS vibe ON hangout_room TYPE string DEFAULT 'Music'
  ASSERT $value IN ['Live', 'Music', 'Cinema', 'Nature'];
DEFINE FIELD IF NOT EXISTS status ON hangout_room TYPE string DEFAULT 'live'
  ASSERT $value IN ['live', 'replay'];
DEFINE FIELD IF NOT EXISTS yt_id ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS nocookie ON hangout_room TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS thumb ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS now_playing ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS duration_sec ON hangout_room TYPE int DEFAULT 3600;
DEFINE FIELD IF NOT EXISTS elapsed_sec ON hangout_room TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS started_at ON hangout_room TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS description ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS pinned ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS intermission ON hangout_room TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS intermission_note ON hangout_room TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS slow_mode ON hangout_room TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS emoji_only ON hangout_room TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS viewers ON hangout_room TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS quiet_count ON hangout_room TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS topics ON hangout_room TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS queue ON hangout_room TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS moments ON hangout_room TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS sort_order ON hangout_room TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON hangout_room TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS hangout_room_status_idx ON hangout_room FIELDS status, sort_order;
DEFINE INDEX IF NOT EXISTS hangout_room_host_idx ON hangout_room FIELDS host;
