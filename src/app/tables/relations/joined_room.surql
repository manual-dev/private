DEFINE TABLE IF NOT EXISTS joined_room TYPE RELATION IN user OUT hangout_room
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS created_at ON joined_room TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS joined_room_pair_idx ON joined_room FIELDS in, out UNIQUE;
