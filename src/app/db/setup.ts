import { access, analyzer, storedFunction } from 'surqlize'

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
