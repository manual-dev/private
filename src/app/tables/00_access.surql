-- ============================================================================
-- Authentication Access & Session Verification (SurrealDB v4)
-- ============================================================================

-- Record-level auth with server-side invite, registration, format validation,
-- and real session/status revocation via AUTHENTICATE.
-- Never accepts role/is_admin/status from client signup variables.
DEFINE ACCESS IF NOT EXISTS user ON DATABASE TYPE RECORD
  SIGNUP (
    {
      LET $norm_id = string::lowercase(string::trim($id ?? ''));
      LET $norm_email = string::lowercase(string::trim($email ?? ''));
      LET $norm_handle = string::lowercase(string::trim($handle ?? ''));
      LET $clean_handle = IF string::starts_with($norm_handle, '@') { $norm_handle } ELSE { string::concat('@', $norm_handle) };
      LET $clean_name = string::trim($name ?? '');
      LET $clean_invite = string::uppercase(string::trim($invite_code ?? ''));
      LET $clean_avatar = string::trim($avatar ?? '');
      LET $now = time::now();

      LET $maintenance = (SELECT VALUE value FROM admin_setting:maintenance_mode)[0] == 'true';
      LET $allow_reg = (SELECT VALUE value FROM admin_setting:allow_registration)[0] != 'false';
      LET $require_inv = (SELECT VALUE value FROM admin_setting:require_invite_code)[0] == 'true';
      LET $min_len = math::max([6, math::min([64, <int> ((SELECT VALUE value FROM admin_setting:min_password_length)[0] ?? '8')])]);
      LET $default_role = (SELECT VALUE value FROM admin_setting:default_role)[0] ?? 'Member';
      LET $default_tz = (SELECT VALUE value FROM admin_setting:default_timezone)[0] ?? 'UTC';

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
      IF string::len($clean_avatar) > 0 AND !(string::starts_with($clean_avatar, 'https://') OR string::starts_with($clean_avatar, 'http://') OR (string::starts_with($clean_avatar, '/') AND !string::starts_with($clean_avatar, '//'))) {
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

      RETURN $created;
    }
  )
  SIGNIN (
    SELECT * FROM user
    WHERE string::lowercase(email) = string::lowercase(string::trim($email))
      AND status = 'active'
      AND crypto::argon2::compare(password_hash, $pass)
  )
  AUTHENTICATE {
    IF $token.AC = 'user' {
      IF $auth == NONE {
        THROW 'Authentication required.';
      };
      IF $auth.status != 'active' {
        THROW 'Account is not active.';
      };
      IF $token.jti != NONE {
        LET $s = (
          SELECT token_version, revoked_at, expires_at
          FROM auth_session
          WHERE jti = $token.jti
          LIMIT 1
        )[0];
        IF $s != NONE AND (
          $s.revoked_at != NONE
          OR $s.expires_at <= time::now()
          OR $s.token_version != $auth.token_version
        ) {
          THROW 'Session revoked or expired.';
        };
      };
    };
    RETURN $auth;
  }
  DURATION FOR TOKEN 30d, FOR SESSION 30d;
