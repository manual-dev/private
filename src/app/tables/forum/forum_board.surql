DEFINE TABLE IF NOT EXISTS forum_board SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS slug ON forum_board TYPE string;
DEFINE FIELD IF NOT EXISTS name ON forum_board TYPE string;
DEFINE FIELD IF NOT EXISTS description ON forum_board TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS sort_order ON forum_board TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON forum_board TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS forum_board_slug_idx ON forum_board FIELDS slug UNIQUE;
DEFINE INDEX IF NOT EXISTS forum_board_order_idx ON forum_board FIELDS sort_order;
