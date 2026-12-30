DEFINE TABLE IF NOT EXISTS blog_series SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS title ON blog_series TYPE string;
DEFINE FIELD IF NOT EXISTS description ON blog_series TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS sort_order ON blog_series TYPE int DEFAULT 0;
DEFINE FIELD IF NOT EXISTS created_at ON blog_series TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS blog_series_order_idx ON blog_series FIELDS sort_order;
