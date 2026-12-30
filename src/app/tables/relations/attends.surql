DEFINE TABLE IF NOT EXISTS attends TYPE RELATION IN user OUT event
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS status ON attends TYPE string DEFAULT 'going'
  ASSERT $value IN ['host', 'going', 'maybe', 'interested', 'waitlist'];
DEFINE FIELD IF NOT EXISTS plus_one ON attends TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS show_card ON attends TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS note ON attends TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS reminder ON attends TYPE bool DEFAULT true;
DEFINE FIELD IF NOT EXISTS created_at ON attends TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS attends_pair_idx ON attends FIELDS in, out UNIQUE;
DEFINE INDEX IF NOT EXISTS attends_out_status_idx ON attends FIELDS out, status;

DEFINE EVENT IF NOT EXISTS attends_going_sync ON TABLE attends WHEN $event IN ['CREATE', 'UPDATE', 'DELETE'] THEN {
  LET $target = IF $event = 'DELETE' { $before.out } ELSE { $after.out };
  LET $cnt = count(SELECT id FROM attends WHERE out = $target AND status IN ['going', 'host']);
  UPDATE $target SET going_count = $cnt;
};
