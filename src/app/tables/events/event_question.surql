DEFINE TABLE IF NOT EXISTS event_question SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update WHERE $auth.status = 'active' AND (author = $auth.id OR event.host = $auth.id OR $auth.is_admin = true)
    FOR delete WHERE (author = $auth.id OR event.host = $auth.id) AND $auth.status = 'active' OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS event ON event_question TYPE record<event>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON event_question TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS body ON event_question TYPE string;
DEFINE FIELD IF NOT EXISTS upvotes ON event_question TYPE int DEFAULT 0
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }
  PERMISSIONS FOR update WHERE $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS answer ON event_question TYPE option<string>
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND event.host != $auth.id { NONE } ELSE { $value }
  PERMISSIONS FOR update WHERE event.host = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS answered_at ON event_question TYPE option<datetime>
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND event.host != $auth.id { NONE } ELSE { $value }
  PERMISSIONS FOR update WHERE event.host = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS created_at ON event_question TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS event_question_event_idx ON event_question FIELDS event, upvotes, created_at;
