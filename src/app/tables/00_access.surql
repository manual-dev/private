-- ============================================================================
-- Authentication Access & Security Functions (SurrealDB v4)
-- ============================================================================

-- Record-level auth with server-side invite, registration, and policy checks.
-- Never accepts role/is_admin/status from client signup variables.
DEFINE ACCESS IF NOT EXISTS user ON DATABASE TYPE RECORD
  SIGNUP (
    {
      LET $norm_email = string::lowercase(string::trim($email));
      LET $norm_handle = string::lowercase(string::trim($handle));
      LET $clean_handle = IF string::starts_with($norm_handle, '@') { $norm_handle } ELSE { string::concat('@', $norm_handle) };
      LET $clean_name = string::trim($name);
      LET $clean_invite = string::uppercase(string::trim($invite_code ?? ''));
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
      IF string::len($pass) < $min_len {
        THROW string::concat('Password must be at least ', <string> $min_len, ' characters.');
      };
      IF !$norm_email OR !string::contains($norm_email, '@') {
        THROW 'Please enter a valid email address.';
      };
      IF !$clean_name {
        THROW 'Please enter your name.';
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
      LET $created = (CREATE type::record('user', $id) CONTENT {
        email: $norm_email,
        password_hash: crypto::argon2::generate($pass),
        name: $clean_name,
        handle: $clean_handle,
        role: $assigned_role,
        tz: $tz ?? $default_tz,
        avatar: $avatar ?? '',
        banner: '',
        bio: '',
        location: '',
        city: '',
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
  DURATION FOR TOKEN 30d, FOR SESSION 30d;

-- Safe password change executed under the authenticated member's own session.
-- Increments token_version to invalidate older sessions when desired.
DEFINE FUNCTION IF NOT EXISTS fn::change_password($current: string, $next: string) {
  IF $auth == NONE {
    THROW 'Authentication required.';
  };
  LET $min_len = math::max([6, math::min([64, <int> ((SELECT VALUE value FROM admin_setting:min_password_length)[0] ?? '8')])]);
  IF string::len($next) < $min_len {
    THROW string::concat('New password must be at least ', <string> $min_len, ' characters.');
  };
  LET $hash = (SELECT VALUE password_hash FROM ONLY $auth.id);
  IF $hash == NONE OR !crypto::argon2::compare($hash, $current) {
    THROW 'Current password is incorrect.';
  };
  UPDATE $auth.id SET
    password_hash = crypto::argon2::generate($next),
    token_version += 1;
  RETURN true;
} PERMISSIONS WHERE $auth != NONE;
