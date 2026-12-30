DEFINE TABLE IF NOT EXISTS hangout_moment SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update, delete WHERE ((author = $auth.id OR room.host = $auth.id) AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS room ON hangout_moment TYPE record<hangout_room>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON hangout_moment TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS time_sec ON hangout_moment TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS note ON hangout_moment TYPE string;
DEFINE FIELD IF NOT EXISTS created_at ON hangout_moment TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS hangout_moment_room_idx ON hangout_moment FIELDS room, time_sec, created_at;
