DEFINE TABLE IF NOT EXISTS marketplace_listing SCHEMAFULL
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.status = 'active' AND seller = $auth.id
    FOR update, delete WHERE (seller = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true;

DEFINE FIELD IF NOT EXISTS seller ON marketplace_listing TYPE record<user>
  REFERENCE ON DELETE REJECT
  READONLY;
DEFINE FIELD IF NOT EXISTS title ON marketplace_listing TYPE string;
DEFINE FIELD IF NOT EXISTS description ON marketplace_listing TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS mode ON marketplace_listing TYPE string DEFAULT 'sale'
  ASSERT $value IN ['sale', 'trade', 'free', 'digital', 'iso'];
DEFINE FIELD IF NOT EXISTS category ON marketplace_listing TYPE string DEFAULT 'keyboards';
DEFINE FIELD IF NOT EXISTS price_usd ON marketplace_listing TYPE float DEFAULT 0;
DEFINE FIELD IF NOT EXISTS original_price_usd ON marketplace_listing TYPE option<float>;
DEFINE FIELD IF NOT EXISTS typical_low_usd ON marketplace_listing TYPE option<float>;
DEFINE FIELD IF NOT EXISTS typical_high_usd ON marketplace_listing TYPE option<float>;
DEFINE FIELD IF NOT EXISTS currency ON marketplace_listing TYPE string DEFAULT 'USD';
DEFINE FIELD IF NOT EXISTS obo ON marketplace_listing TYPE bool DEFAULT false;
DEFINE FIELD IF NOT EXISTS condition ON marketplace_listing TYPE string DEFAULT 'Good';
DEFINE FIELD IF NOT EXISTS fulfillment ON marketplace_listing TYPE array<string> DEFAULT ['pickup'];
DEFINE FIELD IF NOT EXISTS city ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS pickup_spot ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS year ON marketplace_listing TYPE option<int>;
DEFINE FIELD IF NOT EXISTS usage_note ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS flaws ON marketplace_listing TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS included ON marketplace_listing TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS provenance ON marketplace_listing TYPE string DEFAULT '';
DEFINE FIELD IF NOT EXISTS trade_for ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS license ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS checksum ON marketplace_listing TYPE option<string>;
DEFINE FIELD IF NOT EXISTS images ON marketplace_listing TYPE array<string> DEFAULT [];
DEFINE FIELD IF NOT EXISTS status ON marketplace_listing TYPE string DEFAULT 'available'
  ASSERT $value IN ['available', 'pending', 'sold', 'closed'];
DEFINE FIELD IF NOT EXISTS posted_at ON marketplace_listing TYPE datetime DEFAULT time::now();
DEFINE FIELD IF NOT EXISTS created_at ON marketplace_listing TYPE datetime DEFAULT time::now()
  READONLY;

DEFINE INDEX IF NOT EXISTS marketplace_listing_mode_idx ON marketplace_listing FIELDS mode, posted_at;
DEFINE INDEX IF NOT EXISTS marketplace_listing_price_idx ON marketplace_listing FIELDS price_usd, posted_at;
DEFINE INDEX IF NOT EXISTS marketplace_listing_seller_idx ON marketplace_listing FIELDS seller, posted_at;
DEFINE INDEX IF NOT EXISTS marketplace_listing_category_idx ON marketplace_listing FIELDS category, posted_at;
DEFINE INDEX IF NOT EXISTS marketplace_listing_title_ft ON marketplace_listing FIELDS title FULLTEXT ANALYZER search_en BM25;
DEFINE INDEX IF NOT EXISTS marketplace_listing_desc_ft ON marketplace_listing FIELDS description FULLTEXT ANALYZER search_en BM25;
