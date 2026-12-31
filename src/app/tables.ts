import {
  access,
  analyzer,
  edge,
  expr,
  storedFunction,
  t,
  table
} from 'surqlize'

// ---------------------------------------------------------------------------
// Database-level entities (analyzer, stored function, auth access)
// ---------------------------------------------------------------------------

export const searchEnAnalyzer = analyzer('search_en', {
  tokenizers: ['blank', 'class'],
  filters: ['lowercase', 'ascii']
})

export const isSafeUrlFn = storedFunction('is_safe_url', {
  args: [
    ['$url', 'option<string>'],
    ['$allow_empty', 'bool']
  ],
  returns: 'bool',
  body: `
    IF $url == NONE {
      RETURN $allow_empty;
    };
    LET $trimmed = string::trim($url);
    IF $trimmed == '' {
      RETURN $allow_empty;
    };
    RETURN string::starts_with($trimmed, 'https://')
      OR string::starts_with($trimmed, 'http://')
      OR (string::starts_with($trimmed, '/') AND !string::starts_with($trimmed, '//'));
  `.trim(),
  permissions: 'FULL'
})

export const userAccess = access('user', {
  type: 'RECORD',
  signup: `{
    LET $norm_id = string::lowercase(string::trim($id ?? ''));
    LET $norm_email = string::lowercase(string::trim($email ?? ''));
    LET $norm_handle = string::lowercase(string::trim($handle ?? ''));
    LET $clean_handle = IF string::starts_with($norm_handle, '@') { $norm_handle } ELSE { string::concat('@', $norm_handle) };
    LET $clean_name = string::trim($name ?? '');
    LET $clean_invite = string::uppercase(string::trim($invite_code ?? ''));
    LET $clean_avatar = string::trim($avatar ?? '');
    LET $now = time::now();

    LET $cfg = SELECT * FROM ONLY admin_config:main;
    LET $maintenance = $cfg.maintenance_mode ?? false;
    LET $allow_reg = $cfg.allow_registration ?? true;
    LET $require_inv = $cfg.require_invite_code ?? false;
    LET $min_len = math::max([6, math::min([64, $cfg.min_password_length ?? 8])]);
    LET $default_role = $cfg.default_role ?? 'Member';
    LET $default_tz = $cfg.default_timezone ?? 'UTC';

    IF $maintenance {
      THROW 'Registration is paused while maintenance is in progress.';
    };
    IF !$allow_reg {
      THROW 'New account registration is currently closed.';
    };
    IF !string::matches($norm_id, '^[a-z0-9_.-]{2,32}$') {
      THROW 'Handle must be 2-32 characters (letters, numbers, _, ., or -).';
    };
    IF !string::matches(string::slice($clean_handle, 1), '^[a-z0-9_.-]{2,32}$') {
      THROW 'Handle must be 2-32 characters (letters, numbers, _, ., or -).';
    };
    IF string::len($pass) < $min_len {
      THROW string::concat('Password must be at least ', <string> $min_len, ' characters.');
    };
    IF !$norm_email OR !string::contains($norm_email, '@') {
      THROW 'Please enter a valid email address.';
    };
    IF !$clean_name {
      THROW 'Please enter your name.';
    };
    IF !fn::is_safe_url($clean_avatar, true) {
      THROW 'Avatar URL must use http(s) or a relative path.';
    };

    LET $inv = IF string::len($clean_invite) > 0 {
      (SELECT * FROM admin_invite WHERE string::uppercase(code) = $clean_invite LIMIT 1)[0]
    } ELSE {
      NONE
    };

    IF $require_inv AND string::len($clean_invite) == 0 {
      THROW 'An invite code is required to join right now.';
    };
    IF string::len($clean_invite) > 0 {
      IF $inv == NONE OR $inv.revoked_at != NONE {
        THROW 'That invite code is invalid or revoked.';
      };
      IF $inv.expires_at != NONE AND $inv.expires_at <= $now {
        THROW 'That invite code has expired.';
      };
      IF $inv.uses >= $inv.max_uses {
        THROW 'That invite code has already reached its usage limit.';
      };
      IF $inv.email != NONE AND string::lowercase($inv.email) != $norm_email {
        THROW 'That invite code is restricted to a different email.';
      };
    };

    LET $assigned_role = IF $inv != NONE AND $inv.role != NONE { $inv.role } ELSE { $default_role };
    LET $created = (CREATE type::record('user', $norm_id) CONTENT {
      email: $norm_email,
      password_hash: crypto::argon2::generate($pass),
      name: $clean_name,
      handle: $clean_handle,
      role: $assigned_role,
      tz: $tz ?? $default_tz,
      avatar: $clean_avatar,
      banner: '',
      bio: '',
      location: '',
      joined: time::format($now, '%b %Y'),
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
      token_version: 1,
      created_at: $now,
      last_seen_at: $now
    })[0];

    IF $inv != NONE {
      UPDATE $inv.id SET uses += 1;
    };

    CREATE auth_pending CONTENT {
      user: $created.id,
      created_at: $now,
      expires_at: $now + 10s
    };

    RETURN $created;
  }`,
  signin: `{
    LET $u = (
      SELECT * FROM user
      WHERE string::lowercase(email) = string::lowercase(string::trim($email))
        AND status = 'active'
        AND crypto::argon2::compare(password_hash, $pass)
      LIMIT 1
    )[0];
    IF $u != NONE {
      CREATE auth_pending CONTENT {
        user: $u.id,
        created_at: time::now(),
        expires_at: time::now() + 10s
      };
    };
    RETURN $u;
  }`,
  authenticate: `{
    IF $token.AC = 'user' {
      IF $auth == NONE {
        THROW 'Authentication required.';
      };
      IF $auth.status != 'active' {
        THROW 'Account is not active.';
      };
      IF $token.jti == NONE {
        THROW 'Session revoked or expired.';
      };
      LET $s = (
        SELECT token_version, revoked_at, expires_at
        FROM auth_session
        WHERE jti = $token.jti
        LIMIT 1
      )[0];
      IF $s != NONE {
        IF $s.revoked_at != NONE
          OR $s.expires_at <= time::now()
          OR $s.token_version != $auth.token_version {
          THROW 'Session revoked or expired.';
        };
      } ELSE {
        LET $p = (
          SELECT id, created_at
          FROM auth_pending
          WHERE user = $auth.id
            AND expires_at > time::now()
            AND $token.iat >= time::unix(created_at) - 2
          ORDER BY created_at DESC
          LIMIT 1
        )[0];
        IF $p == NONE {
          THROW 'Session revoked or expired.';
        };
        DELETE $p.id;
        LET $ttl_days = math::max([1, math::min([365, (SELECT VALUE session_ttl_days FROM ONLY admin_config:main) ?? 30])]);
        CREATE auth_session CONTENT {
          user: $auth.id,
          jti: $token.jti,
          token_version: $auth.token_version,
          created_at: time::now(),
          expires_at: time::now() + type::duration(string::concat(<string> ($ttl_days * 86400), 's')),
          revoked_at: NONE
        };
      };
    };
    RETURN $auth;
  }`,
  duration: {
    token: '30d',
    session: '30d'
  }
})

export const entities = [searchEnAnalyzer, isSafeUrlFn, userAccess] as const

// ---------------------------------------------------------------------------
// Shared nested value schemas (single source of truth for embedded objects)
// ---------------------------------------------------------------------------

export const chatQuoteSchema = t.object({
  authorId: t.string(),
  snippet: t.string()
})

export const chatMediaSchema = t.object({
  url: t.string(),
  alt: t.string(),
  caption: t.string()
})

export const chatCodeSchema = t.object({
  filename: t.string(),
  lang: t.string(),
  code: t.string()
})

export const chatFileSchema = t.object({
  ext: t.string(),
  name: t.string(),
  meta: t.string(),
  summary: t.string()
})

export const simplePollOptionSchema = t.object({
  label: t.string(),
  votes: t.number()
})

export const keyedPollOptionSchema = t.object({
  id: t.string(),
  label: t.string(),
  votes: t.number()
})

export const socialPhotoSchema = t.object({
  src: t.string(),
  alt: t.string(),
  caption: t.string(),
  meta: t.option(t.string())
})

export const socialSwatchSchema = t.object({
  id: t.string(),
  name: t.string(),
  bg: t.string(),
  surface: t.string(),
  accent: t.string(),
  ink: t.string()
})

export const socialCodeSchema = t.object({
  filename: t.string(),
  language: t.string(),
  code: t.string()
})

export const socialQuoteSchema = t.object({
  postId: t.option(t.string()),
  authorId: t.string(),
  time: t.string(),
  text: t.string()
})

export const socialLinkSchema = t.object({
  href: t.string(),
  domain: t.string(),
  title: t.string(),
  excerpt: t.string(),
  meta: t.string(),
  image: t.string()
})

export const socialThreadNoteSchema = t.object({
  id: t.string(),
  time: t.string(),
  text: t.string()
})

export const eventRunOfShowItemSchema = t.object({
  label: t.string(),
  offsetMin: t.number()
})

export const blogBlockSchema = t.union([
  t.object({
    id: t.option(t.string()),
    type: t.literal('p'),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('h2'),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('quote'),
    text: t.string(),
    cite: t.option(t.string())
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('code'),
    text: t.string(),
    filename: t.option(t.string()),
    lang: t.option(t.string())
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('callout'),
    title: t.string(),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('ul'),
    items: t.array(t.string())
  })
])

// Shared reusable permission clauses
const ADMIN_ONLY = 'WHERE $auth.is_admin = true'
const ACTIVE_AUTH = "WHERE $auth.status = 'active'"
const ACTIVE_OR_ADMIN_COUNTER_VALUE =
  'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { 0 } ELSE { $value }'
const ACTIVE_OR_ADMIN_BOOL_VALUE =
  'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true { false } ELSE { $value }'

// ---------------------------------------------------------------------------
// Core tables
// ---------------------------------------------------------------------------

export const user = table('user', {
  email: t
    .option(t.string())
    .assert("$value != NONE AND string::contains($value, '@')")
    .permissions({
      select: 'WHERE id = $auth.id OR $auth.is_admin = true',
      create: ADMIN_ONLY,
      update: ADMIN_ONLY
    }),
  password_hash: t.string().default('').permissions({
    select: 'none',
    create: 'none',
    update: 'none'
  }),
  name: t.string(),
  handle: t
    .string()
    .assert("string::matches($value, '^@[a-z0-9_.-]{2,32}$')")
    .permissions({
      create: ADMIN_ONLY,
      update: ADMIN_ONLY
    }),
  role: t.string().default('Member').permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  avatar: t.string().default('').assert('fn::is_safe_url($value, true)'),
  banner: t.string().default('').assert('fn::is_safe_url($value, true)'),
  bio: t.string().default(''),
  location: t.string().default(''),
  tz: t.string().default('UTC'),
  joined: t
    .string()
    .default(expr("time::format(time::now(), '%b %Y')"))
    .permissions({
      create: ADMIN_ONLY,
      update: ADMIN_ONLY
    }),
  website: t.option(t.string()).assert('fn::is_safe_url($value, true)'),
  response_time: t.option(t.string()).default('').permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  completed: t.option(t.int()).default(0).permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  online: t.bool().default(false),
  presence: t
    .string()
    .default('Active')
    .assert("$value IN ['Active', 'Deep focus', 'In a huddle', 'Away']"),
  mood: t.string().default(''),
  illustrated: t.bool().default(true),
  show_in_directory: t.bool().default(true),
  show_city: t.bool().default(true),
  auto_veil_spoilers: t.bool().default(true),
  read_receipts: t.bool().default(true),
  notify_mentions: t.bool().default(true),
  notify_events: t.bool().default(true),
  notify_wiki: t.bool().default(true),
  verified: t.option(t.bool()).default(false).permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  is_admin: t.option(t.bool()).default(false).permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  status: t
    .string()
    .default('active')
    .assert("$value IN ['active', 'suspended', 'deleted']")
    .permissions({
      create: ADMIN_ONLY,
      update: ADMIN_ONLY
    }),
  token_version: t.option(t.int()).default(1).permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  created_at: t.option(t.date()).default(expr('time::now()')).permissions({
    create: ADMIN_ONLY,
    update: ADMIN_ONLY
  }),
  last_seen_at: t.option(t.date())
})
  .schemafull()
  .permissions({
    select: "WHERE status = 'active' OR id = $auth.id OR $auth.is_admin = true",
    create: ADMIN_ONLY,
    update: "WHERE (id = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete: ADMIN_ONLY
  })
  .index('user_email_idx', { fields: ['email'], unique: true })
  .index('user_handle_idx', { fields: ['handle'], unique: true })
  .index('user_status_idx', { fields: ['status'] })
  .index('user_name_ft', {
    fields: ['name'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('user_handle_ft', {
    fields: ['handle'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const auth_session = table('auth_session', {
  user: t.record('user').references('user').onDelete('CASCADE').readonly(),
  jti: t.string().assert('string::len($value) >= 8').readonly(),
  token_version: t.int().default(1).readonly(),
  label: t.string().default('Web session').readonly(),
  created_at: t.date().default(expr('time::now()')).readonly(),
  expires_at: t.date().readonly(),
  revoked_at: t
    .option(t.date())
    .valueExpr('IF $before != NONE { $before } ELSE { $value }')
})
  .schemafull()
  .permissions({
    select: 'WHERE user = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE $auth.status = 'active' AND user = $auth.id AND revoked_at = NONE AND token_version = $auth.token_version AND expires_at > time::now()",
    update: 'WHERE user = $auth.id OR $auth.is_admin = true',
    delete: ADMIN_ONLY
  })
  .index('auth_session_jti_idx', { fields: ['jti'], unique: true })
  .index('auth_session_user_idx', {
    fields: ['user', 'revoked_at', 'expires_at']
  })
  .index('auth_session_expires_idx', { fields: ['expires_at'] })

export const auth_pending = table('auth_pending', {
  user: t.record('user').references('user').onDelete('CASCADE').readonly(),
  created_at: t.date().default(expr('time::now()')).readonly(),
  expires_at: t.date().readonly()
})
  .schemafull()
  .permissions('NONE')
  .index('auth_pending_user_idx', { fields: ['user', 'expires_at'] })

export const notification = table('notification', {
  recipient: t.record('user').references('user').onDelete('CASCADE'),
  actor: t.option(t.record('user')).references('user').onDelete('UNSET'),
  kind: t
    .string()
    .default('mention')
    .assert(
      "$value IN ['mention', 'reply', 'like', 'follow', 'event', 'wiki', 'offer', 'system']"
    ),
  title: t.string(),
  href: t
    .string()
    .default('/')
    .assert("string::starts_with($value, '/') AND !string::starts_with($value, '//')"),
  read: t.bool().default(false),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'WHERE recipient = $auth.id OR $auth.is_admin = true',
    create: "WHERE $auth.status = 'active' AND actor = $auth.id",
    update: 'WHERE recipient = $auth.id OR $auth.is_admin = true',
    delete: 'WHERE recipient = $auth.id OR $auth.is_admin = true'
  })
  .index('notification_recipient_idx', { fields: ['recipient', 'created_at'] })
  .index('notification_unread_idx', { fields: ['recipient', 'read'] })

export const tag = table('tag', {
  slug: t.string(),
  label: t.string(),
  color: t.string().default('#6ea378'),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ACTIVE_AUTH,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('tag_slug_idx', { fields: ['slug'], unique: true })

export const upload = table('upload', {
  owner: t
    .option(t.record('user'))
    .references('user')
    .onDelete('UNSET')
    .readonly(),
  url: t.string().assert('fn::is_safe_url($value, false)'),
  filename: t.string().default(''),
  mime: t.string().default(''),
  size: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND owner = $auth.id",
    update:
      "WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('upload_owner_idx', { fields: ['owner', 'created_at'] })

// ---------------------------------------------------------------------------
// Admin tables
// ---------------------------------------------------------------------------

export const admin_config = table('admin_config', {
  site_name: t.string().default('Hearth Community'),
  site_tagline: t.string().default(''),
  site_description: t.string().default(''),
  support_email: t.string().default(''),
  default_timezone: t.string().default('UTC'),
  maintenance_mode: t.bool().default(false),
  maintenance_message: t.string().default(''),
  allow_registration: t.bool().default(true),
  require_invite_code: t.bool().default(false),
  default_role: t.string().default('Member'),
  min_password_length: t
    .int()
    .default(8)
    .assert('$value >= 6 AND $value <= 64'),
  session_ttl_days: t
    .int()
    .default(30)
    .assert('$value >= 1 AND $value <= 365'),
  max_sessions_per_user: t
    .int()
    .default(5)
    .assert('$value >= 1 AND $value <= 50'),
  allow_custom_avatars: t.bool().default(true),
  allow_profile_banners: t.bool().default(true),
  terms_url: t.string().default('').assert('fn::is_safe_url($value, true)'),
  privacy_url: t.string().default('').assert('fn::is_safe_url($value, true)'),
  code_of_conduct_url: t
    .string()
    .default('')
    .assert('fn::is_safe_url($value, true)'),
  updated_at: t.date().default(expr('time::now()')),
  updated_by: t.option(t.record('user')).references('user').onDelete('UNSET')
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })

export const admin_setting_section = table('admin_setting_section', {
  key: t.string(),
  title: t.string(),
  subtitle: t.string().default(''),
  icon: t.string().default('gear'),
  sort_order: t.int().default(0)
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('admin_setting_section_key_idx', { fields: ['key'], unique: true })
  .index('admin_setting_section_order_idx', { fields: ['sort_order'] })

export const admin_setting = table('admin_setting', {
  key: t.string(),
  value: t.string().default(''),
  section: t.string().default('general'),
  group_label: t.string().default(''),
  label: t.string().default(''),
  description: t.string().default(''),
  input_type: t
    .union([
      t.literal('text'),
      t.literal('textarea'),
      t.literal('email'),
      t.literal('url'),
      t.literal('number'),
      t.literal('select'),
      t.literal('toggle')
    ])
    .default('text'),
  options: t.array(t.string()).default([]),
  placeholder: t.string().default(''),
  icon: t.string().default('sliders-horizontal'),
  min_val: t.option(t.int()),
  max_val: t.option(t.int()),
  is_required: t.bool().default(false),
  sort_order: t.int().default(0),
  updated_at: t.date().default(expr('time::now()')),
  updated_by: t.option(t.record('user')).references('user').onDelete('UNSET')
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('admin_setting_key_idx', { fields: ['key'], unique: true })
  .index('admin_setting_section_idx', { fields: ['section', 'sort_order'] })
  .index('admin_setting_label_ft', {
    fields: ['label'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const admin_invite = table('admin_invite', {
  code: t.string(),
  role: t.string().default('Member'),
  email: t.option(t.string()),
  max_uses: t.int().default(1),
  uses: t.int().default(0),
  note: t.string().default(''),
  expires_at: t.option(t.date()),
  revoked_at: t.option(t.date()),
  created_by: t.option(t.record('user')).references('user').onDelete('UNSET'),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: ADMIN_ONLY,
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('admin_invite_code_idx', { fields: ['code'], unique: true })
  .index('admin_invite_created_idx', { fields: ['created_at'] })
  .index('admin_invite_note_ft', {
    fields: ['note'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const admin_audit_log = table('admin_audit_log', {
  actor: t.option(t.record('user')).references('user').onDelete('UNSET'),
  actor_name: t.string().default(''),
  actor_handle: t.string().default(''),
  action: t.string(),
  category: t.string().default('settings'),
  target_type: t.string().default(''),
  target_id: t.string().default(''),
  target_label: t.string().default(''),
  summary: t.string().default(''),
  metadata: t.object({}).flexible().default({}),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: ADMIN_ONLY,
    create: ADMIN_ONLY
  })
  .index('admin_audit_created_idx', { fields: ['created_at'] })
  .index('admin_audit_category_idx', { fields: ['category', 'created_at'] })

// ---------------------------------------------------------------------------
// Blog tables
// ---------------------------------------------------------------------------

export const blog_series = table('blog_series', {
  title: t.string(),
  description: t.string().default(''),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()'))
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('blog_series_order_idx', { fields: ['sort_order'] })

export const blog_post = table('blog_post', {
  slug: t.string(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  title: t.string(),
  excerpt: t.string().default(''),
  body: t.string().default(''),
  category: t.string().default('Engineering'),
  status: t
    .string()
    .default('published')
    .assert("$value IN ['draft', 'published', 'archived']"),
  featured: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  read_min: t.int().default(1),
  series: t
    .option(t.record('blog_series'))
    .references('blog_series')
    .onDelete('UNSET'),
  series_part: t.option(t.int()),
  image: t.string().default('').assert('fn::is_safe_url($value, true)'),
  image_caption: t.option(t.string()),
  alt: t.string().default(''),
  tags: t.array(t.string()).default([]),
  blocks: t.array(blogBlockSchema).flexible().default([]),
  likes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  comment_count: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  published_at: t.date().default(expr('time::now()')),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE status = 'published' OR author = $auth.id OR $auth.is_admin = true",
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('blog_post_slug_idx', { fields: ['slug'], unique: true })
  .index('blog_post_status_pub_idx', { fields: ['status', 'published_at'] })
  .index('blog_post_series_idx', { fields: ['series', 'series_part'] })
  .index('blog_post_author_idx', { fields: ['author', 'published_at'] })
  .index('blog_post_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('blog_post_body_ft', {
    fields: ['body'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const blog_comment = table('blog_comment', {
  post: t
    .record('blog_post')
    .references('blog_post')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string(),
  likes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE post.status = 'published' OR post.author = $auth.id OR author = $auth.id OR $auth.is_admin = true",
    create:
      "WHERE $auth.status = 'active' AND author = $auth.id AND post.status = 'published'",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('blog_comment_post_idx', {
    fields: ['post', 'sort_order', 'created_at']
  })
  .index('blog_comment_author_idx', { fields: ['author', 'created_at'] })
  .event('blog_comment_created', {
    on: 'CREATE',
    body: 'UPDATE $after.post SET comment_count += 1;'
  })
  .event('blog_comment_deleted', {
    on: 'DELETE',
    body: 'UPDATE $before.post SET comment_count = math::max([0, comment_count - 1]);'
  })

// ---------------------------------------------------------------------------
// Chat tables
// ---------------------------------------------------------------------------

export const chat_channel = table('chat_channel', {
  slug: t.string(),
  name: t.string(),
  topic: t.string().default(''),
  kind: t
    .string()
    .default('channel')
    .assert("$value IN ['channel', 'dm', 'public', 'private']"),
  member_id: t.option(t.record('user')).references('user').onDelete('UNSET'),
  typing_text: t.option(t.string()),
  live_huddle_count: t.int().default(0),
  date_label: t.string().default('Today'),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE kind IN ['channel', 'public'] OR $auth.id IN <-member_of<-user OR $auth.is_admin = true",
    create: ACTIVE_AUTH,
    update:
      "WHERE $auth.is_admin = true OR ($auth.status = 'active' AND $auth.id IN (SELECT VALUE in FROM member_of WHERE out = $parent.id AND role IN ['owner', 'moderator']))",
    delete: ADMIN_ONLY
  })
  .index('chat_channel_slug_idx', { fields: ['slug'], unique: true })
  .index('chat_channel_order_idx', { fields: ['sort_order'] })

export const chat_message = table('chat_message', {
  channel: t
    .record('chat_channel')
    .references('chat_channel')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string().default(''),
  kind: t
    .union([t.literal('default'), t.literal('decision'), t.literal('system')])
    .default('default'),
  decision_status: t.option(
    t.union([t.literal('Agreed'), t.literal('Open')])
  ),
  pinned: t.bool().default(false),
  edited: t.bool().default(false),
  quote: t.option(chatQuoteSchema).flexible(),
  media: t.array(chatMediaSchema).flexible().default([]),
  code: t.option(chatCodeSchema).flexible(),
  file: t.option(chatFileSchema).flexible(),
  mention_ids: t.array(t.string()).default([]),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE channel.kind IN ['channel', 'public'] OR $auth.id IN channel<-member_of<-user OR $auth.is_admin = true",
    create:
      "WHERE $auth.status = 'active' AND author = $auth.id AND (channel.kind IN ['channel', 'public'] OR $auth.id IN channel<-member_of<-user)",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('chat_message_channel_idx', {
    fields: ['channel', 'sort_order', 'created_at']
  })
  .index('chat_message_author_idx', { fields: ['author', 'created_at'] })
  .index('chat_message_pinned_idx', { fields: ['channel', 'pinned'] })
  .index('chat_message_body_ft', {
    fields: ['body'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const chat_poll = table('chat_poll', {
  message: t
    .record('chat_message')
    .references('chat_message')
    .onDelete('CASCADE')
    .readonly(),
  question: t.string(),
  options: t.array(simplePollOptionSchema).flexible().default([]),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE message.channel.kind IN ['channel', 'public'] OR $auth.id IN message.channel<-member_of<-user OR $auth.is_admin = true",
    create:
      "WHERE $auth.status = 'active' AND (message.author = $auth.id OR $auth.is_admin = true)",
    update:
      "WHERE (message.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (message.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('chat_poll_message_idx', { fields: ['message'], unique: true })

// ---------------------------------------------------------------------------
// Events tables
// ---------------------------------------------------------------------------

export const event = table('event', {
  host: t.record('user').references('user').onDelete('REJECT').readonly(),
  title: t.string(),
  description: t.string().default(''),
  format: t
    .string()
    .default('virtual')
    .assert("$value IN ['virtual', 'physical', 'hybrid']"),
  topic: t.string().default('community'),
  starts_at: t.date().default(expr('time::now()')),
  ends_at: t.option(t.date()),
  duration_min: t.int().default(60),
  city: t.option(t.string()),
  venue: t.option(t.string()),
  platform: t.option(t.string()),
  lat: t.option(t.float()),
  lng: t.option(t.float()),
  capacity: t.int().default(0),
  going_count: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  price: t.string().default('Free'),
  access: t.array(t.string()).default([]),
  image: t.string().default('').assert('fn::is_safe_url($value, true)'),
  run_of_show: t.array(eventRunOfShowItemSchema).flexible().default([]),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND host = $auth.id",
    update:
      "WHERE (host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('event_starts_idx', { fields: ['starts_at'] })
  .index('event_host_idx', { fields: ['host', 'starts_at'] })
  .index('event_format_idx', { fields: ['format', 'starts_at'] })
  .index('event_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('event_desc_ft', {
    fields: ['description'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const event_question = table('event_question', {
  event: t.record('event').references('event').onDelete('CASCADE').readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string(),
  upvotes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  answer: t
    .option(t.string())
    .valueExpr(
      'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND event.host != $auth.id { NONE } ELSE { $value }'
    )
    .permissions({
      update: 'WHERE event.host = $auth.id OR $auth.is_admin = true'
    }),
  answered_at: t
    .option(t.date())
    .valueExpr(
      'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND event.host != $auth.id { NONE } ELSE { $value }'
    )
    .permissions({
      update: 'WHERE event.host = $auth.id OR $auth.is_admin = true'
    }),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE $auth.status = 'active' AND (author = $auth.id OR event.host = $auth.id OR $auth.is_admin = true)",
    delete:
      "WHERE (author = $auth.id OR event.host = $auth.id) AND $auth.status = 'active' OR $auth.is_admin = true"
  })
  .index('event_question_event_idx', {
    fields: ['event', 'upvotes', 'created_at']
  })

// ---------------------------------------------------------------------------
// Forum tables
// ---------------------------------------------------------------------------

export const forum_board = table('forum_board', {
  slug: t.string(),
  name: t.string(),
  description: t.string().default(''),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()'))
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('forum_board_slug_idx', { fields: ['slug'], unique: true })
  .index('forum_board_order_idx', { fields: ['sort_order'] })

export const forum_thread = table('forum_thread', {
  num: t.string().default(''),
  board: t.record('forum_board').references('forum_board').onDelete('REJECT'),
  author: t
    .record('user')
    .default(expr('$auth.id'))
    .references('user')
    .onDelete('REJECT')
    .readonly(),
  kind: t
    .union([
      t.literal('discussion'),
      t.literal('question'),
      t.literal('rfc'),
      t.literal('release')
    ])
    .default('discussion'),
  title: t.string(),
  body: t.string().default(''),
  preview: t
    .string()
    .default('')
    .valueExpr(
      "IF $value != '' { $value } ELSE { string::slice(string::replace(string::trim(body ?? ''), '\\n', ' '), 0, 180) }"
    ),
  pinned: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  locked: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  solved: t.bool().default(false),
  views: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  votes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  reply_count: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  read_min: t
    .int()
    .default(0)
    .valueExpr(
      'IF $value > 0 { $value } ELSE { math::max([1, <int> math::ceil(array::len(string::words(body ?? \'\')) / 200)]) }'
    ),
  figure_src: t.option(t.string()).assert('fn::is_safe_url($value, true)'),
  figure_alt: t.option(t.string()),
  figure_caption: t.option(t.string()),
  code_filename: t.option(t.string()),
  code_language: t.option(t.string()),
  code_body: t.option(t.string()),
  created_at: t.date().default(expr('time::now()')).readonly(),
  updated_at: t.date().default(expr('time::now()'))
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('forum_thread_board_idx', {
    fields: ['board', 'pinned', 'created_at']
  })
  .index('forum_thread_created_idx', { fields: ['created_at'] })
  .index('forum_thread_votes_idx', { fields: ['votes', 'created_at'] })
  .index('forum_thread_author_idx', { fields: ['author', 'created_at'] })
  .index('forum_thread_solved_idx', { fields: ['solved', 'created_at'] })
  .index('forum_thread_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('forum_thread_body_ft', {
    fields: ['body'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const forum_reply = table('forum_reply', {
  thread: t
    .record('forum_thread')
    .references('forum_thread')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  parent: t
    .option(t.record('forum_reply'))
    .references('forum_reply')
    .onDelete('UNSET'),
  body: t.string().default(''),
  is_solution: t
    .bool()
    .default(false)
    .valueExpr(
      'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND thread.author != $auth.id { false } ELSE { $value }'
    )
    .permissions({
      update: 'WHERE thread.author = $auth.id OR $auth.is_admin = true'
    }),
  votes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND author = $auth.id AND thread.locked = false",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('forum_reply_thread_idx', { fields: ['thread', 'created_at'] })
  .index('forum_reply_author_idx', { fields: ['author', 'created_at'] })
  .index('forum_reply_solution_idx', { fields: ['thread', 'is_solution'] })
  .event('forum_reply_created', {
    on: 'CREATE',
    body: 'UPDATE $after.thread SET reply_count += 1, updated_at = time::now();'
  })
  .event('forum_reply_deleted', {
    on: 'DELETE',
    body: 'UPDATE $before.thread SET reply_count = math::max([0, reply_count - 1]);'
  })

export const forum_poll = table('forum_poll', {
  thread: t
    .record('forum_thread')
    .references('forum_thread')
    .onDelete('CASCADE')
    .readonly(),
  question: t.string(),
  status_label: t.string().default('Open'),
  closes_in: t.string().default(''),
  options: t.array(keyedPollOptionSchema).flexible().default([]),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (thread.author = $auth.id OR $auth.is_admin = true)",
    update:
      "WHERE (thread.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (thread.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('forum_poll_thread_idx', { fields: ['thread'], unique: true })

// ---------------------------------------------------------------------------
// Hangouts tables
// ---------------------------------------------------------------------------

export const hangout_room = table('hangout_room', {
  host: t.record('user').references('user').onDelete('REJECT').readonly(),
  name: t.string(),
  vibe: t
    .string()
    .default('Music')
    .assert("$value IN ['Live', 'Music', 'Cinema', 'Nature']"),
  status: t.string().default('live').assert("$value IN ['live', 'replay']"),
  yt_id: t.string().default(''),
  nocookie: t.bool().default(true),
  thumb: t.string().default('').assert('fn::is_safe_url($value, true)'),
  now_playing: t.string().default(''),
  duration_sec: t.int().default(3600),
  elapsed_sec: t.int().default(0),
  started_at: t.date().default(expr('time::now()')),
  description: t.string().default(''),
  pinned: t.string().default(''),
  intermission: t.bool().default(false),
  intermission_note: t.string().default(''),
  slow_mode: t.int().default(0),
  emoji_only: t.bool().default(false),
  quiet_count: t.int().default(0),
  topics: t.array(t.string()).default([]),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND host = $auth.id",
    update:
      "WHERE (host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('hangout_room_status_idx', { fields: ['status', 'sort_order'] })
  .index('hangout_room_host_idx', { fields: ['host'] })

export const hangout_message = table('hangout_message', {
  room: t
    .record('hangout_room')
    .references('hangout_room')
    .onDelete('CASCADE')
    .readonly(),
  author: t
    .option(t.record('user'))
    .references('user')
    .onDelete('UNSET')
    .readonly(),
  body: t.string().default(''),
  spoiler: t.bool().default(false),
  reply_to: t
    .option(t.record('hangout_message'))
    .references('hangout_message')
    .onDelete('UNSET'),
  is_system: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (author = $auth.id OR (is_system = true AND $auth.is_admin = true))",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('hangout_message_room_idx', {
    fields: ['room', 'sort_order', 'created_at']
  })

export const hangout_moment = table('hangout_moment', {
  room: t
    .record('hangout_room')
    .references('hangout_room')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  time_sec: t.int().default(0),
  note: t.string(),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE ((author = $auth.id OR room.host = $auth.id) AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE ((author = $auth.id OR room.host = $auth.id) AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('hangout_moment_room_idx', {
    fields: ['room', 'time_sec', 'created_at']
  })

export const hangout_poll = table('hangout_poll', {
  room: t
    .record('hangout_room')
    .references('hangout_room')
    .onDelete('CASCADE')
    .readonly(),
  question: t.string(),
  options: t.array(simplePollOptionSchema).flexible().default([]),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (room.host = $auth.id OR $auth.is_admin = true)",
    update:
      "WHERE (room.host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (room.host = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('hangout_poll_room_idx', { fields: ['room', 'created_at'] })

export const hangout_queue_item = table('hangout_queue_item', {
  room: t
    .record('hangout_room')
    .references('hangout_room')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  title: t.string(),
  duration_sec: t.int().default(180),
  votes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  status: t
    .string()
    .default('queued')
    .assert("$value IN ['queued', 'playing', 'played']")
    .valueExpr(
      "IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND room.host != $auth.id { 'queued' } ELSE { $value }"
    )
    .permissions({
      update: 'WHERE room.host = $auth.id OR $auth.is_admin = true'
    }),
  yt_id: t.option(t.string()),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE $auth.status = 'active' AND (author = $auth.id OR room.host = $auth.id OR $auth.is_admin = true)",
    delete:
      "WHERE (author = $auth.id OR room.host = $auth.id) AND $auth.status = 'active' OR $auth.is_admin = true"
  })
  .index('hangout_queue_room_idx', {
    fields: ['room', 'status', 'votes', 'created_at']
  })

// ---------------------------------------------------------------------------
// Marketplace tables
// ---------------------------------------------------------------------------

export const marketplace_listing = table('marketplace_listing', {
  seller: t.record('user').references('user').onDelete('REJECT').readonly(),
  title: t.string(),
  description: t.string().default(''),
  mode: t
    .string()
    .default('sale')
    .assert("$value IN ['sale', 'trade', 'free', 'digital', 'iso']"),
  category: t.string().default('keyboards'),
  price_usd: t.float().default(0),
  original_price_usd: t.option(t.float()),
  typical_low_usd: t.option(t.float()),
  typical_high_usd: t.option(t.float()),
  currency: t.string().default('USD'),
  obo: t.bool().default(false),
  condition: t.string().default('Good'),
  fulfillment: t.array(t.string()).default(['pickup']),
  city: t.option(t.string()),
  pickup_spot: t.option(t.string()),
  year: t.option(t.int()),
  usage_note: t.option(t.string()),
  flaws: t.string().default(''),
  included: t.array(t.string()).default([]),
  provenance: t.string().default(''),
  trade_for: t.option(t.string()),
  license: t.option(t.string()),
  checksum: t.option(t.string()),
  images: t.array(t.string()).default([]),
  status: t
    .string()
    .default('available')
    .assert("$value IN ['available', 'pending', 'sold', 'closed']"),
  posted_at: t.date().default(expr('time::now()')),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND seller = $auth.id",
    update:
      "WHERE (seller = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (seller = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('marketplace_listing_mode_idx', { fields: ['mode', 'posted_at'] })
  .index('marketplace_listing_price_idx', { fields: ['price_usd', 'posted_at'] })
  .index('marketplace_listing_seller_idx', { fields: ['seller', 'posted_at'] })
  .index('marketplace_listing_category_idx', {
    fields: ['category', 'posted_at']
  })
  .index('marketplace_listing_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('marketplace_listing_desc_ft', {
    fields: ['description'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const marketplace_wanted = table('marketplace_wanted', {
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  title: t.string(),
  description: t.string().default(''),
  category: t.string().default('keyboards'),
  budget_usd: t.option(t.float()),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('marketplace_wanted_created_idx', { fields: ['created_at'] })
  .index('marketplace_wanted_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const marketplace_question = table('marketplace_question', {
  listing: t
    .record('marketplace_listing')
    .references('marketplace_listing')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  question: t.string(),
  answer: t
    .option(t.string())
    .valueExpr(
      'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND listing.seller != $auth.id { NONE } ELSE { $value }'
    )
    .permissions({
      update: 'WHERE listing.seller = $auth.id OR $auth.is_admin = true'
    }),
  answered_at: t
    .option(t.date())
    .valueExpr(
      'IF $before == NONE AND $auth != NONE AND $auth.is_admin != true AND listing.seller != $auth.id { NONE } ELSE { $value }'
    )
    .permissions({
      update: 'WHERE listing.seller = $auth.id OR $auth.is_admin = true'
    }),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE $auth.status = 'active' AND (author = $auth.id OR listing.seller = $auth.id OR $auth.is_admin = true)",
    delete:
      "WHERE ((author = $auth.id OR listing.seller = $auth.id) AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('marketplace_question_listing_idx', {
    fields: ['listing', 'created_at']
  })

export const marketplace_bag_item = table('marketplace_bag_item', {
  owner: t.record('user').references('user').onDelete('CASCADE').readonly(),
  listing: t
    .record('marketplace_listing')
    .references('marketplace_listing')
    .onDelete('CASCADE')
    .readonly(),
  fulfillment: t
    .string()
    .default('pickup')
    .assert("$value IN ['pickup', 'digital', 'shipping']"),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'WHERE owner = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (owner = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete: 'WHERE owner = $auth.id OR $auth.is_admin = true'
  })
  .index('marketplace_bag_owner_listing_idx', {
    fields: ['owner', 'listing'],
    unique: true
  })

// ---------------------------------------------------------------------------
// Social tables
// ---------------------------------------------------------------------------

export const social_topic = table('social_topic', {
  tag: t.string(),
  category: t.string().default('General'),
  posts: t.int().default(0),
  trend: t.int().default(0)
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: ADMIN_ONLY,
    update: ADMIN_ONLY,
    delete: ADMIN_ONLY
  })
  .index('social_topic_tag_idx', { fields: ['tag'], unique: true })
  .index('social_topic_trend_idx', { fields: ['trend'] })

export const social_post = table('social_post', {
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string().default(''),
  is_arrival: t.bool().default(false),
  pinned: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  reposted_by: t.option(t.record('user')).references('user').onDelete('UNSET'),
  likes: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  reposts: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  reply_count: t
    .int()
    .default(0)
    .valueExpr(ACTIVE_OR_ADMIN_COUNTER_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  photos: t.option(t.array(socialPhotoSchema)).flexible(),
  swatches: t.option(t.array(socialSwatchSchema)).flexible(),
  code: t.option(socialCodeSchema).flexible(),
  quote: t.option(socialQuoteSchema).flexible(),
  link: t.option(socialLinkSchema).flexible(),
  thread_notes: t.option(t.array(socialThreadNoteSchema)).flexible(),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('social_post_created_idx', { fields: ['created_at'] })
  .index('social_post_author_idx', { fields: ['author', 'created_at'] })
  .index('social_post_order_idx', {
    fields: ['is_arrival', 'sort_order', 'created_at']
  })
  .index('social_post_body_ft', {
    fields: ['body'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const social_reply = table('social_reply', {
  post: t
    .record('social_post')
    .references('social_post')
    .onDelete('CASCADE')
    .readonly(),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string(),
  sort_order: t.int().default(0),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('social_reply_post_idx', {
    fields: ['post', 'sort_order', 'created_at']
  })
  .index('social_reply_author_idx', { fields: ['author', 'created_at'] })
  .event('social_reply_created', {
    on: 'CREATE',
    body: 'UPDATE $after.post SET reply_count += 1;'
  })
  .event('social_reply_deleted', {
    on: 'DELETE',
    body: 'UPDATE $before.post SET reply_count = math::max([0, reply_count - 1]);'
  })

export const social_poll = table('social_poll', {
  post: t
    .record('social_post')
    .references('social_post')
    .onDelete('CASCADE')
    .readonly(),
  question: t.string(),
  closes_in: t.string().default(''),
  options: t.array(keyedPollOptionSchema).flexible().default([]),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (post.author = $auth.id OR $auth.is_admin = true)",
    update:
      "WHERE (post.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (post.author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('social_poll_post_idx', { fields: ['post'], unique: true })

// ---------------------------------------------------------------------------
// Wiki tables
// ---------------------------------------------------------------------------

export const wiki_page = table('wiki_page', {
  slug: t.string(),
  title: t.string(),
  folder: t.string().default('Start Here'),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  body: t.string().default(''),
  status: t
    .union([t.literal('verified'), t.literal('stale'), t.literal('draft')])
    .default('verified'),
  pinned: t.bool().default(false),
  banner: t.string().default('').assert('fn::is_safe_url($value, true)'),
  is_custom: t
    .bool()
    .default(false)
    .valueExpr(ACTIVE_OR_ADMIN_BOOL_VALUE)
    .permissions({ update: ADMIN_ONLY }),
  rev: t.int().default(1),
  updated_at: t.date().default(expr('time::now()')),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    update: "WHERE $auth.status = 'active' OR $auth.is_admin = true",
    delete:
      "WHERE (author = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('wiki_page_slug_idx', { fields: ['slug'], unique: true })
  .index('wiki_page_updated_idx', { fields: ['updated_at'] })
  .index('wiki_page_status_idx', { fields: ['status', 'updated_at'] })
  .index('wiki_page_title_ft', {
    fields: ['title'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })
  .index('wiki_page_body_ft', {
    fields: ['body'],
    fulltext: { analyzer: 'search_en', bm25: true }
  })

export const wiki_revision = table('wiki_revision', {
  page: t
    .record('wiki_page')
    .references('wiki_page')
    .onDelete('CASCADE')
    .readonly(),
  rev_id: t.string(),
  rev_order: t.int().default(1),
  author: t.record('user').references('user').onDelete('REJECT').readonly(),
  note: t.string().default(''),
  body: t.string().default(''),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' AND author = $auth.id",
    delete: ADMIN_ONLY
  })
  .index('wiki_revision_page_idx', { fields: ['page', 'rev_order'] })
  .index('wiki_revision_page_rev_idx', {
    fields: ['page', 'rev_id'],
    unique: true
  })

// ---------------------------------------------------------------------------
// Graph edges (full typed multi-table endpoint unions via Surqlize)
// ---------------------------------------------------------------------------

export const attends = edge('user', 'attends', 'event', {
  status: t
    .union([
      t.literal('host'),
      t.literal('going'),
      t.literal('maybe'),
      t.literal('interested'),
      t.literal('waitlist')
    ])
    .default('going'),
  plus_one: t.int().default(0),
  show_card: t.bool().default(true),
  note: t.string().default(''),
  reminder: t.bool().default(true),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('attends_pair_idx', { fields: ['in', 'out'], unique: true })
  .index('attends_out_status_idx', { fields: ['out', 'status'] })
  .event('attends_going_sync', {
    on: ['CREATE', 'UPDATE', 'DELETE'],
    body: `
      LET $target = IF $event = 'DELETE' { $before.out } ELSE { $after.out };
      LET $cnt = count(SELECT id FROM attends WHERE out = $target AND status IN ['going', 'host']);
      UPDATE $target SET going_count = $cnt;
    `.trim()
  })

export const bookmarked = edge(
  'user',
  'bookmarked',
  [
    'forum_thread',
    'chat_message',
    'blog_post',
    'social_post',
    'event',
    'hangout_room',
    'marketplace_listing',
    'wiki_page'
  ],
  {
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'WHERE in = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('bookmarked_pair_idx', { fields: ['in', 'out'], unique: true })

export const edited = edge('user', 'edited', 'wiki_page', {
  summary: t.string().default(''),
  rev: t.int().default(1),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('edited_out_idx', { fields: ['out', 'rev'] })

export const follows = edge('user', 'follows', 'user', {
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('follows_pair_idx', { fields: ['in', 'out'], unique: true })

export const joined_room = edge('user', 'joined_room', 'hangout_room', {
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('joined_room_pair_idx', { fields: ['in', 'out'], unique: true })

export const links_to = edge('wiki_page', 'links_to', 'wiki_page', {
  label: t.string().default(''),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select: 'FULL',
    create: "WHERE $auth.status = 'active' OR $auth.is_admin = true",
    delete: "WHERE $auth.status = 'active' OR $auth.is_admin = true"
  })
  .index('links_to_pair_idx', { fields: ['in', 'out'], unique: true })

export const member_of = edge('user', 'member_of', 'chat_channel', {
  role: t
    .union([
      t.literal('owner'),
      t.literal('moderator'),
      t.literal('member')
    ])
    .default('member'),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      "WHERE out.kind IN ['channel', 'public'] OR in = $auth.id OR $auth.id IN out<-member_of<-user OR $auth.is_admin = true",
    create:
      "WHERE $auth.status = 'active' AND ((in = $auth.id AND out.kind IN ['channel', 'public'] AND role = 'member') OR $auth.id IN (SELECT VALUE in FROM member_of WHERE out = $this.out AND role IN ['owner', 'moderator']) OR $auth.is_admin = true)",
    update:
      "WHERE $auth.is_admin = true OR ($auth.status = 'active' AND $auth.id IN (SELECT VALUE in FROM member_of WHERE out = $parent.out AND role = 'owner'))",
    delete: 'WHERE in = $auth.id OR $auth.is_admin = true'
  })
  .index('member_of_pair_idx', { fields: ['in', 'out'], unique: true })

export const mentions = edge(
  [
    'forum_thread',
    'forum_reply',
    'chat_message',
    'blog_post',
    'social_post',
    'social_reply'
  ],
  'mentions',
  'user',
  {
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (in.author = $auth.id OR $auth.is_admin = true)",
    delete: ADMIN_ONLY
  })
  .index('mentions_pair_idx', { fields: ['in', 'out'], unique: true })
  .index('mentions_out_idx', { fields: ['out', 'created_at'] })

export const offered = edge('user', 'offered', 'marketplace_listing', {
  amount: t
    .float()
    .default(0)
    .assert('$value >= 0')
    .permissions({
      update:
        "WHERE (in = $auth.id AND status = 'pending') OR $auth.is_admin = true"
    }),
  message: t
    .string()
    .default('')
    .permissions({
      update:
        "WHERE (in = $auth.id AND status = 'pending') OR $auth.is_admin = true"
    }),
  status: t
    .union([
      t.literal('pending'),
      t.literal('accepted'),
      t.literal('declined'),
      t.literal('withdrawn')
    ])
    .default('pending')
    .permissions({
      update:
        "WHERE (out.seller = $auth.id AND $value IN ['accepted', 'declined']) OR (in = $auth.id AND $value = 'withdrawn') OR $auth.is_admin = true"
    }),
  created_at: t.date().default(expr('time::now()')).readonly()
})
  .schemafull()
  .permissions({
    select:
      'WHERE in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE $auth.status = 'active' AND in = $auth.id AND status = 'pending'",
    update:
      "WHERE $auth.status = 'active' AND (in = $auth.id OR out.seller = $auth.id OR $auth.is_admin = true)",
    delete: 'WHERE in = $auth.id OR $auth.is_admin = true'
  })
  .index('offered_out_idx', { fields: ['out', 'created_at'] })

export const reacted = edge(
  'user',
  'reacted',
  [
    'forum_thread',
    'forum_reply',
    'chat_message',
    'blog_post',
    'blog_comment',
    'social_post',
    'hangout_message'
  ],
  {
    emoji: t.string(),
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('reacted_key_idx', { fields: ['in', 'out', 'emoji'], unique: true })
  .index('reacted_out_idx', { fields: ['out', 'emoji'] })

export const read_state = edge(
  'user',
  'read_state',
  ['forum_thread', 'chat_channel'],
  {
    last_read_at: t.date().default(expr('time::now()'))
  }
)
  .schemafull()
  .permissions({
    select:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('read_state_pair_idx', { fields: ['in', 'out'], unique: true })

export const replied_to = edge(
  ['forum_reply', 'chat_message', 'social_reply', 'social_post', 'blog_comment'],
  'replied_to',
  ['forum_thread', 'forum_reply', 'chat_message', 'social_post', 'blog_post'],
  {
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.status = 'active' AND (in.author = $auth.id OR $auth.is_admin = true)",
    delete: ADMIN_ONLY
  })
  .index('replied_to_pair_idx', { fields: ['in', 'out'], unique: true })
  .index('replied_to_out_idx', { fields: ['out'] })

export const subscribes = edge(
  'user',
  'subscribes',
  [
    'forum_thread',
    'chat_channel',
    'hangout_room',
    'wiki_page',
    'event',
    'blog_post',
    'social_post',
    'marketplace_listing'
  ],
  {
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'WHERE in = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('subscribes_pair_idx', { fields: ['in', 'out'], unique: true })

export const tagged = edge(
  [
    'forum_thread',
    'blog_post',
    'social_post',
    'event',
    'marketplace_listing',
    'wiki_page'
  ],
  'tagged',
  'tag',
  {
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'FULL',
    create:
      "WHERE $auth.is_admin = true OR ($auth.status = 'active' AND (in.author = $auth.id OR in.host = $auth.id OR in.seller = $auth.id OR record::tb(in) = 'wiki_page'))",
    delete:
      "WHERE $auth.is_admin = true OR ($auth.status = 'active' AND (in.author = $auth.id OR in.host = $auth.id OR in.seller = $auth.id OR record::tb(in) = 'wiki_page'))"
  })
  .index('tagged_pair_idx', { fields: ['in', 'out'], unique: true })
  .index('tagged_out_idx', { fields: ['out'] })

export const voted = edge(
  'user',
  'voted',
  [
    'forum_thread',
    'forum_reply',
    'forum_poll',
    'chat_poll',
    'social_poll',
    'hangout_poll',
    'blog_post',
    'blog_comment',
    'event_question',
    'hangout_queue_item'
  ],
  {
    option_id: t.option(t.string()),
    created_at: t.date().default(expr('time::now()')).readonly()
  }
)
  .schemafull()
  .permissions({
    select: 'WHERE in = $auth.id OR $auth.is_admin = true',
    create:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    update:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true",
    delete:
      "WHERE (in = $auth.id AND $auth.status = 'active') OR $auth.is_admin = true"
  })
  .index('voted_pair_idx', { fields: ['in', 'out'], unique: true })
  .index('voted_out_opt_idx', { fields: ['out', 'option_id'] })
  .event('voted_sync', {
    on: ['CREATE', 'UPDATE', 'DELETE'],
    body: `
      LET $target = IF $event = 'DELETE' { $before.out } ELSE { $after.out };
      LET $tb = record::tb($target);
      IF $tb = 'forum_thread' {
        UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb = 'forum_reply' {
        UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb = 'blog_post' {
        UPDATE $target SET likes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb = 'blog_comment' {
        UPDATE $target SET likes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb = 'event_question' {
        UPDATE $target SET upvotes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb = 'hangout_queue_item' {
        UPDATE $target SET votes = count(SELECT id FROM voted WHERE out = $target);
      } ELSE IF $tb IN ['forum_poll', 'chat_poll', 'social_poll', 'hangout_poll'] {
        LET $opts = (SELECT VALUE options FROM ONLY $target) ?? [];
        LET $next = $opts.map(|$o| {
          id: $o.id,
          label: $o.label,
          votes: count(SELECT id FROM voted WHERE out = $target AND option_id = $o.id)
        });
        UPDATE $target SET options = $next;
      };
    `.trim()
  })

// ---------------------------------------------------------------------------
// Unified schema tuple
// ---------------------------------------------------------------------------

export const schema = [
  // core
  user,
  auth_session,
  auth_pending,
  notification,
  tag,
  upload,
  // admin
  admin_config,
  admin_setting_section,
  admin_setting,
  admin_invite,
  admin_audit_log,
  // blog
  blog_series,
  blog_post,
  blog_comment,
  // chat
  chat_channel,
  chat_message,
  chat_poll,
  // events
  event,
  event_question,
  // forum
  forum_board,
  forum_thread,
  forum_reply,
  forum_poll,
  // hangouts
  hangout_room,
  hangout_message,
  hangout_moment,
  hangout_poll,
  hangout_queue_item,
  // marketplace
  marketplace_listing,
  marketplace_wanted,
  marketplace_question,
  marketplace_bag_item,
  // social
  social_topic,
  social_post,
  social_reply,
  social_poll,
  // wiki
  wiki_page,
  wiki_revision,
  // edges
  attends,
  bookmarked,
  edited,
  follows,
  joined_room,
  links_to,
  member_of,
  mentions,
  offered,
  reacted,
  read_state,
  replied_to,
  subscribes,
  tagged,
  voted
] as const

// ---------------------------------------------------------------------------
// Inferred record & embedded value types (single source of truth)
// ---------------------------------------------------------------------------

export type ChatQuote = t.infer<typeof chatQuoteSchema>
export type ChatMedia = t.infer<typeof chatMediaSchema>
export type ChatCodeBlock = t.infer<typeof chatCodeSchema>
export type ChatFile = t.infer<typeof chatFileSchema>
export type SimplePollOption = t.infer<typeof simplePollOptionSchema>
export type KeyedPollOption = t.infer<typeof keyedPollOptionSchema>
export type SocialPhoto = t.infer<typeof socialPhotoSchema>
export type SocialSwatch = t.infer<typeof socialSwatchSchema>
export type SocialCode = t.infer<typeof socialCodeSchema>
export type SocialQuote = t.infer<typeof socialQuoteSchema>
export type SocialLink = t.infer<typeof socialLinkSchema>
export type SocialThreadNote = t.infer<typeof socialThreadNoteSchema>
export type EventRunOfShowItem = t.infer<typeof eventRunOfShowItemSchema>
export type BlogBlockRecord = t.infer<typeof blogBlockSchema>

export type UserRecord = t.infer<(typeof user)['schema']>
export type AuthSessionRecord = t.infer<(typeof auth_session)['schema']>
export type AdminConfigRecord = t.infer<(typeof admin_config)['schema']>
export type AdminSettingSectionRecord = t.infer<
  (typeof admin_setting_section)['schema']
>
export type AdminSettingRecord = t.infer<(typeof admin_setting)['schema']>
export type AdminInviteRecord = t.infer<(typeof admin_invite)['schema']>
export type AdminAuditLogRecord = t.infer<(typeof admin_audit_log)['schema']>
export type BlogSeriesRecord = t.infer<(typeof blog_series)['schema']>
export type BlogPostRecord = t.infer<(typeof blog_post)['schema']>
export type BlogCommentRecord = t.infer<(typeof blog_comment)['schema']>
export type ChatChannelRecord = t.infer<(typeof chat_channel)['schema']>
export type ChatMessageRecord = t.infer<(typeof chat_message)['schema']>
export type ChatPollRecord = t.infer<(typeof chat_poll)['schema']>
export type EventRecord = t.infer<(typeof event)['schema']>
export type EventQuestionRecord = t.infer<(typeof event_question)['schema']>
export type ForumBoardRecord = t.infer<(typeof forum_board)['schema']>
export type ForumThreadRecord = t.infer<(typeof forum_thread)['schema']>
export type ForumReplyRecord = t.infer<(typeof forum_reply)['schema']>
export type ForumPollRecord = t.infer<(typeof forum_poll)['schema']>
export type HangoutRoomRecord = t.infer<(typeof hangout_room)['schema']>
export type HangoutMessageRecord = t.infer<(typeof hangout_message)['schema']>
export type HangoutMomentRecord = t.infer<(typeof hangout_moment)['schema']>
export type HangoutPollRecord = t.infer<(typeof hangout_poll)['schema']>
export type HangoutQueueItemRecord = t.infer<
  (typeof hangout_queue_item)['schema']
>
export type MarketplaceListingRecord = t.infer<
  (typeof marketplace_listing)['schema']
>
export type MarketplaceWantedRecord = t.infer<
  (typeof marketplace_wanted)['schema']
>
export type MarketplaceQuestionRecord = t.infer<
  (typeof marketplace_question)['schema']
>
export type MarketplaceBagItemRecord = t.infer<
  (typeof marketplace_bag_item)['schema']
>
export type SocialTopicRecord = t.infer<(typeof social_topic)['schema']>
export type SocialPostRecord = t.infer<(typeof social_post)['schema']>
export type SocialReplyRecord = t.infer<(typeof social_reply)['schema']>
export type SocialPollRecord = t.infer<(typeof social_poll)['schema']>
export type WikiPageRecord = t.infer<(typeof wiki_page)['schema']>
export type WikiRevisionRecord = t.infer<(typeof wiki_revision)['schema']>
