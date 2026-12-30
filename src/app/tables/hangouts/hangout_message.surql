DEFINE TABLE IF NOT EXISTS hangout_message SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND (author = $auth.id OR (is_system = true AND $auth.is_admin = true))
    FOR update, delete WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS room ON hangout_message TYPE record<hangout_room>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON hangout_message TYPE option<record<user>>
  REFERENCE ON DELETE UNSET
  READONLY;
DEFINE FIELD IF NOT EXISTS body ON hangout_message TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS spoiler ON hangout_message TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS reply_to ON hangout_message TYPE option<record<hangout_message>>
  REFERENCE ON DELETE UNSET;
DEFINE FIELD IF NOT EXISTS is_system ON hangout_message TYPE bool DEFAULT false
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS sort_order ON hangout_message TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON hangout_message TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS hangout_message_room_idx ON hangout_message FIELDS room, sort_order, created_at;
