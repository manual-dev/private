DEFINE TABLE IF NOT EXISTS wiki_revision SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS page ON wiki_revision TYPE record<wiki_page>;
DEFINE FIELD IF NOT EXISTS rev_id ON wiki_revision TYPE string;
DEFINE FIELD IF NOT EXISTS rev_order ON wiki_revision TYPE int DEFAULT 1;
DEFINE FIELD IF NOT EXISTS author ON wiki_revision TYPE record<user>;
DEFINE FIELD IF NOT EXISTS note ON wiki_revision TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS body ON wiki_revision TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS created_at ON wiki_revision TYPE datetime DEFAULT time::now();

DEFINE INDEX IF NOT EXISTS wiki_revision_page_idx ON wiki_revision FIELDS page, rev_order;
DEFINE INDEX IF NOT EXISTS wiki_revision_page_rev_idx ON wiki_revision FIELDS page, rev_id UNIQUE;
