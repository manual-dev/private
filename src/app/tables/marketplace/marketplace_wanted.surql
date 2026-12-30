DEFINE TABLE IF NOT EXISTS marketplace_wanted SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS author ON marketplace_wanted TYPE record<user>;
DEFINE FIELD IF NOT EXISTS title ON marketplace_wanted TYPE string;
DEFINE FIELD IF NOT EXISTS description ON marketplace_wanted TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS category ON marketplace_wanted TYPE string DEFAULT 'keyboards';
DEFINE FIELD IF NOT EXISTS budget_usd ON marketplace_wanted TYPE option<float>;
DEFINE FIELD IF NOT EXISTS created_at ON marketplace_wanted TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS marketplace_wanted_created_idx ON marketplace_wanted FIELDS created_at;
