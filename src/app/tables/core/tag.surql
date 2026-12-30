DEFINE TABLE IF NOT EXISTS tag SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.id != NONE;

DEFINE FIELD IF NOT EXISTS slug ON tag TYPE string;
DEFINE FIELD IF NOT EXISTS label ON tag TYPE string;
DEFINE FIELD IF NOT EXISTS color ON tag TYPE string DEFAULT '#6ea378';
DEFINE FIELD IF NOT EXISTS created_at ON tag TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS tag_slug_idx ON tag FIELDS slug UNIQUE;
