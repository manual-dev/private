DEFINE TABLE IF NOT EXISTS hangout_queue_item SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update WHERE $auth.status = 'active' AND (author = $auth.id OR room.host = $auth.id OR $auth.is_admin = true)
    FOR delete WHERE (author = $auth.id OR room.host = $auth.id) AND $auth.status = 'active' OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS room ON hangout_queue_item TYPE record<hangout_room>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON hangout_queue_item TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS title ON hangout_queue_item TYPE string;
DEFINE FIELD IF NOT EXISTS duration_sec ON hangout_queue_item TYPE int DEFAULT 180;
DEFINE FIELD IF NOT EXISTS votes ON hangout_queue_item TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS status ON hangout_queue_item TYPE string DEFAULT 'queued'
  ASSERT $value IN ['queued', 'playing', 'played']
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND room.host != $auth.id { 'queued' } ELSE { $value }
  PERMISSIONS FOR update WHERE room.host = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS yt_id ON hangout_queue_item TYPE option<string>;
DEFINE FIELD IF NOT EXISTS sort_order ON hangout_queue_item TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON hangout_queue_item TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS hangout_queue_room_idx ON hangout_queue_item FIELDS room, status, votes, created_at;
