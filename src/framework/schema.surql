-- ============================================================================
-- Single-Instance Community Graph Schema (SurrealDB v4 / SurrealQL)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Auth: Native RECORD Access (argon2 password hashing + JWT tokens)
-- ----------------------------------------------------------------------------
DEFINE ACCESS IF NOT EXISTS user ON DATABASE TYPE RECORD
  SIGNUP (
    CREATE type::record('user', $id) CONTENT {
      email: string::lowercase(string::trim($email)),
      password_hash: crypto::argon2::generate($pass),
      name: string::trim($name),
      handle: $handle,
      role: $role ?? 'Member',
      tz: $tz ?? 'UTC',
      avatar: $avatar ?? '',
      banner: '',
      bio: '',
      location: '',
      city: '',
      joined: time::format(time::now(), '%b %Y'),
      website: NONE,
      online: true,
      presence: 'Active',
      mood: '',
      illustrated: true,
      show_in_directory: true,
      show_city: true,
      auto_veil_spoilers: true,
      read_receipts: true,
      notify_mentions: true,
      notify_events: true,
      notify_wiki: true,
      is_admin: false,
      status: 'active',
      created_at: time::unix(time::now()),
      last_seen_at: time::unix(time::now())
    }
  )
  SIGNIN (
    SELECT * FROM user
    WHERE string::lowercase(email) = string::lowercase(string::trim($email))
      AND status = 'active'
      AND crypto::argon2::compare(password_hash, $pass)
  )
  DURATION FOR TOKEN 30d, FOR SESSION 30d;

-- ----------------------------------------------------------------------------
-- Shared Core Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS user SCHEMALESS
  PERMISSIONS
    FOR select WHERE status = 'active' OR id = $auth.id OR $auth.is_admin = true
    FOR update WHERE id = $auth.id OR $auth.is_admin = true
    FOR delete WHERE $auth.is_admin = true;

DEFINE INDEX IF NOT EXISTS user_email_idx ON user FIELDS email UNIQUE;
DEFINE INDEX IF NOT EXISTS user_handle_idx ON user FIELDS handle UNIQUE;

DEFINE TABLE IF NOT EXISTS tag SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.id != NONE;

DEFINE TABLE IF NOT EXISTS notification SCHEMALESS
  PERMISSIONS
    FOR select WHERE recipient = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE recipient = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS upload SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.id != NONE;

-- ----------------------------------------------------------------------------
-- Admin Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS admin_setting SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS admin_setting_section SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS admin_invite SCHEMALESS
  PERMISSIONS
    FOR select WHERE $auth.is_admin = true
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS admin_audit_log SCHEMALESS
  PERMISSIONS
    FOR select WHERE $auth.is_admin = true
    FOR create WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Forum Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS forum_board SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS forum_thread SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS forum_reply SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS forum_poll SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Chat Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS chat_channel SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS chat_message SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS chat_poll SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Blog Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS blog_post SCHEMALESS
  PERMISSIONS
    FOR select WHERE status = 'published' OR author = $auth.id OR $auth.is_admin = true
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS blog_series SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS blog_comment SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Social Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS social_post SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS social_reply SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS social_topic SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS social_poll SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Events Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS event SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE host = $auth.id OR $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Hangouts Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS hangout_room SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE host = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS hangout_message SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS hangout_poll SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Marketplace Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS marketplace_listing SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE seller = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS marketplace_wanted SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR update, delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS marketplace_bag_item SCHEMALESS
  PERMISSIONS
    FOR select, create, update, delete WHERE owner = $auth.id OR $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Wiki Nodes
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS wiki_page SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create, update WHERE $auth.id != NONE
    FOR delete WHERE author = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS wiki_revision SCHEMALESS
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE
    FOR delete WHERE $auth.is_admin = true;

-- ----------------------------------------------------------------------------
-- Graph Edges (RELATE relations connecting the entire community)
-- ----------------------------------------------------------------------------
DEFINE TABLE IF NOT EXISTS follows TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS subscribes TYPE RELATION
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS authored TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS replied_to TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE;

DEFINE TABLE IF NOT EXISTS reacted TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS bookmarked TYPE RELATION
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS mentions TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create WHERE $auth.id != NONE;

DEFINE TABLE IF NOT EXISTS tagged TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE $auth.id != NONE;

DEFINE TABLE IF NOT EXISTS attends TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS hosted TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS joined_room TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS member_of TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS offered TYPE RELATION
  PERMISSIONS
    FOR select WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true
    FOR create WHERE in = $auth.id
    FOR update WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS links_to TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create, delete WHERE $auth.id != NONE;

DEFINE TABLE IF NOT EXISTS edited TYPE RELATION
  PERMISSIONS
    FOR select FULL
    FOR create WHERE in = $auth.id OR $auth.is_admin = true;

DEFINE TABLE IF NOT EXISTS voted TYPE RELATION
  PERMISSIONS
    FOR select WHERE in = $auth.id OR $auth.is_admin = true
    FOR create, update, delete WHERE in = $auth.id OR $auth.is_admin = true;
