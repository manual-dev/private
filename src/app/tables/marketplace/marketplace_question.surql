DEFINE TABLE IF NOT EXISTS marketplace_question SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND author = $auth.id
    FOR update WHERE $auth.status = 'active' AND (author = $auth.id OR listing.seller = $auth.id OR $auth.is_admin = true)
    FOR delete WHERE ((author = $auth.id OR listing.seller = $auth.id) AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS listing ON marketplace_question TYPE record<marketplace_listing>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS author ON marketplace_question TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS question ON marketplace_question TYPE string;
DEFINE FIELD IF NOT EXISTS answer ON marketplace_question TYPE option<string>
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND listing.seller != $auth.id { NONE } ELSE { $value }
  PERMISSIONS FOR update WHERE listing.seller = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS answered_at ON marketplace_question TYPE option<datetime>
  VALUE IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND listing.seller != $auth.id { NONE } ELSE { $value }
  PERMISSIONS FOR update WHERE listing.seller = $auth.id OR $auth.is_admin = true;
DEFINE FIELD IF NOT EXISTS created_at ON marketplace_question TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS marketplace_question_listing_idx ON marketplace_question FIELDS listing, created_at;
