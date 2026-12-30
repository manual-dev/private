DEFINE TABLE IF NOT EXISTS hangout_poll SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND (room.host = $auth.id OR $auth.is_admin = true)
    FOR update, delete WHERE (room.host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS room ON hangout_poll TYPE record<hangout_room>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS question ON hangout_poll TYPE string;
DEFINE FIELD IF NOT EXISTS options ON hangout_poll TYPE array<object> FLEXIBLE DEFAULT [];
DEFINE FIELD IF NOT EXISTS created_at ON hangout_poll TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS hangout_poll_room_idx ON hangout_poll FIELDS room, created_at;
