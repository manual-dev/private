import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT admin_setting:allow_registration CONTENT { key: 'allow_registration', value: 'true', category: 'auth', label: 'Allow registration' };
    UPSERT admin_setting:require_invite_code CONTENT { key: 'require_invite_code', value: 'false', category: 'auth', label: 'Require invite code' };
    UPSERT admin_setting:default_role CONTENT { key: 'default_role', value: 'Member', category: 'auth', label: 'Default member role' };
    UPSERT admin_setting:default_timezone CONTENT { key: 'default_timezone', value: 'UTC', category: 'general', label: 'Default timezone' };
    UPSERT admin_setting:min_password_length CONTENT { key: 'min_password_length', value: '8', category: 'auth', label: 'Minimum password length' };
    UPSERT admin_setting:maintenance_mode CONTENT { key: 'maintenance_mode', value: 'false', category: 'system', label: 'Maintenance mode' };
    UPSERT admin_setting:community_name CONTENT { key: 'community_name', value: 'Hearth Community', category: 'general', label: 'Community name' };

    UPSERT admin_invite:welcome2026 CONTENT {
      code: 'WELCOME2026',
      role: 'Member',
      email: NONE,
      max_uses: 25,
      uses: 0,
      expires_at: NONE,
      revoked_at: NONE,
      created_by: user:elena,
      created_at: time::unix(time::now()) - 86400 * 10
    };

    UPSERT admin_audit_log:init CONTENT {
      actor: user:elena,
      action: 'community.bootstrap',
      target: 'database',
      detail: 'Initialized SurrealDB community graph and default settings',
      created_at: time::unix(time::now())
    };
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Admin seed failed: ${err.message}`)
  }
}
