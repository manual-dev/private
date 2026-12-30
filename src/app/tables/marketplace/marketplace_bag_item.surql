DEFINE TABLE IF NOT EXISTS marketplace_bag_item SCHEMAFULL
  PERMISSIONS
    FOR select, delete WHERE owner = $auth.id OR $auth.is_admin = true
    FOR create, update WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS owner ON marketplace_bag_item TYPE record<user>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS listing ON marketplace_bag_item TYPE record<marketplace_listing>
  REFERENCE ON DELETE CASCADE
  READONLY;
DEFINE FIELD IF NOT EXISTS fulfillment ON marketplace_bag_item TYPE string DEFAULT 'pickup'
  ASSERT $value IN ['pickup', 'digital', 'shipping'];
DEFINE FIELD IF NOT EXISTS created_at ON marketplace_bag_item TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS marketplace_bag_owner_listing_idx ON marketplace_bag_item FIELDS owner, listing UNIQUE;
