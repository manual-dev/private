import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT admin_setting_section:general CONTENT { key: 'general', title: 'General', subtitle: 'Workspace identity, defaults, and maintenance mode.', icon: 'sliders-horizontal', sort_order: 1 };
      UPSERT admin_setting_section:access CONTENT { key: 'access', title: 'Access & Registration', subtitle: 'Sign-ups, invites, passwords, and session limits.', icon: 'shield-check', sort_order: 2 };
      UPSERT admin_setting_section:profiles CONTENT { key: 'profiles', title: 'Profiles & Policies', subtitle: 'Member media permissions and public links.', icon: 'users', sort_order: 3 };

      UPSERT admin_setting:site_name CONTENT { key: 'site_name', value: 'Hearth Community', section: 'general', group_label: 'Identity', label: 'Community name', description: 'Shown in navigation chrome, page titles, and emails.', input_type: 'text', options: [], placeholder: 'Hearth Community', icon: 'house', is_required: true, sort_order: 1, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:site_tagline CONTENT { key: 'site_tagline', value: 'Calm connected spaces', section: 'general', group_label: 'Identity', label: 'Tagline', description: 'Short subtitle shown on sign-in and welcome screens.', input_type: 'text', options: [], placeholder: 'A shared place to talk and build', icon: 'sparkle', is_required: false, sort_order: 2, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:site_description CONTENT { key: 'site_description', value: 'Forum, chat, essays, events, hangouts, marketplace, and wiki in one shared graph.', section: 'general', group_label: 'Identity', label: 'Description', description: 'Meta description for the workspace.', input_type: 'textarea', options: [], placeholder: '', icon: 'note', is_required: false, sort_order: 3, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:support_email CONTENT { key: 'support_email', value: 'hello@community.local', section: 'general', group_label: 'Identity', label: 'Support email', description: 'Contact address shown to members.', input_type: 'email', options: [], placeholder: 'hello@community.local', icon: 'envelope', is_required: false, sort_order: 4, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:default_timezone CONTENT { key: 'default_timezone', value: 'UTC', section: 'general', group_label: 'Defaults', label: 'Default timezone', description: 'Used when new members join.', input_type: 'select', options: ['UTC', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo'], placeholder: '', icon: 'clock', is_required: true, sort_order: 5, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:maintenance_mode CONTENT { key: 'maintenance_mode', value: 'false', section: 'general', group_label: 'Availability', label: 'Maintenance mode', description: 'Pauses new sign-ups and shows a notice on sign-in.', input_type: 'toggle', options: [], placeholder: '', icon: 'wrench', is_required: false, sort_order: 6, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:maintenance_message CONTENT { key: 'maintenance_message', value: 'We are applying scheduled updates. Check back shortly.', section: 'general', group_label: 'Availability', label: 'Maintenance notice', description: 'Displayed when maintenance mode is enabled.', input_type: 'textarea', options: [], placeholder: '', icon: 'info', is_required: false, sort_order: 7, updated_at: time::now(), updated_by: user:elena };

      UPSERT admin_setting:allow_registration CONTENT { key: 'allow_registration', value: 'true', section: 'access', group_label: 'Sign-ups', label: 'Allow registration', description: 'Let visitors create new member accounts.', input_type: 'toggle', options: [], placeholder: '', icon: 'user-plus', is_required: false, sort_order: 1, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:require_invite_code CONTENT { key: 'require_invite_code', value: 'false', section: 'access', group_label: 'Sign-ups', label: 'Require invite code', description: 'Require an active invite code to complete registration.', input_type: 'toggle', options: [], placeholder: '', icon: 'ticket', is_required: false, sort_order: 2, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:default_role CONTENT { key: 'default_role', value: 'Member', section: 'access', group_label: 'Sign-ups', label: 'Default member role', description: 'Role assigned to newly registered members without an invite override.', input_type: 'select', options: ['Member', 'Contributor', 'Observer'], placeholder: '', icon: 'identification-badge', is_required: true, sort_order: 3, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:min_password_length CONTENT { key: 'min_password_length', value: '8', section: 'access', group_label: 'Security', label: 'Minimum password length', description: 'Minimum characters required for member passwords.', input_type: 'number', options: [], placeholder: '8', icon: 'lock', min_val: 6, max_val: 64, is_required: true, sort_order: 4, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:session_ttl_days CONTENT { key: 'session_ttl_days', value: '30', section: 'access', group_label: 'Security', label: 'Session lifetime (days)', description: 'How long member sign-in tokens stay valid.', input_type: 'number', options: [], placeholder: '30', icon: 'calendar', min_val: 1, max_val: 90, is_required: true, sort_order: 5, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:max_sessions_per_user CONTENT { key: 'max_sessions_per_user', value: '5', section: 'access', group_label: 'Security', label: 'Max sessions per user', description: 'Advisory limit for active member sessions.', input_type: 'number', options: [], placeholder: '5', icon: 'devices', min_val: 1, max_val: 20, is_required: true, sort_order: 6, updated_at: time::now(), updated_by: user:elena };

      UPSERT admin_setting:allow_custom_avatars CONTENT { key: 'allow_custom_avatars', value: 'true', section: 'profiles', group_label: 'Media', label: 'Allow custom avatars', description: 'Let members upload custom profile pictures.', input_type: 'toggle', options: [], placeholder: '', icon: 'user-circle', is_required: false, sort_order: 1, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:allow_profile_banners CONTENT { key: 'allow_profile_banners', value: 'true', section: 'profiles', group_label: 'Media', label: 'Allow profile banners', description: 'Let members customize their profile banner image.', input_type: 'toggle', options: [], placeholder: '', icon: 'image', is_required: false, sort_order: 2, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:terms_url CONTENT { key: 'terms_url', value: '', section: 'profiles', group_label: 'Links', label: 'Terms URL', description: 'Optional link to terms of service.', input_type: 'url', options: [], placeholder: 'https://...', icon: 'file-text', is_required: false, sort_order: 3, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:privacy_url CONTENT { key: 'privacy_url', value: '', section: 'profiles', group_label: 'Links', label: 'Privacy URL', description: 'Optional link to privacy policy.', input_type: 'url', options: [], placeholder: 'https://...', icon: 'shield', is_required: false, sort_order: 4, updated_at: time::now(), updated_by: user:elena };
      UPSERT admin_setting:code_of_conduct_url CONTENT { key: 'code_of_conduct_url', value: '', section: 'profiles', group_label: 'Links', label: 'Code of conduct URL', description: 'Optional link to community guidelines.', input_type: 'url', options: [], placeholder: 'https://...', icon: 'handshake', is_required: false, sort_order: 5, updated_at: time::now(), updated_by: user:elena };

      UPSERT admin_config:main CONTENT {
        site_name: 'Hearth Community',
        site_tagline: 'Calm connected spaces',
        site_description: 'Forum, chat, essays, events, hangouts, marketplace, and wiki in one shared graph.',
        support_email: 'hello@community.local',
        default_timezone: 'UTC',
        maintenance_mode: false,
        maintenance_message: 'We are applying scheduled updates. Check back shortly.',
        allow_registration: true,
        require_invite_code: false,
        default_role: 'Member',
        min_password_length: 8,
        session_ttl_days: 30,
        max_sessions_per_user: 5,
        allow_custom_avatars: true,
        allow_profile_banners: true,
        terms_url: '',
        privacy_url: '',
        code_of_conduct_url: '',
        updated_at: time::now(),
        updated_by: user:elena
      };

      UPSERT admin_invite:welcome2026 CONTENT {
        code: 'WELCOME2026',
        role: 'Member',
        email: NONE,
        max_uses: 25,
        uses: 0,
        note: 'Default community onboarding invite',
        expires_at: NONE,
        revoked_at: NONE,
        created_by: user:elena,
        created_at: time::now() - 10d
      };

      UPSERT admin_audit_log:init CONTENT {
        actor: user:elena,
        actor_name: 'Elena Vance',
        actor_handle: '@elena',
        action: 'community.bootstrap',
        category: 'settings',
        target_type: 'database',
        target_id: 'main',
        target_label: 'SurrealDB',
        summary: 'Initialized SCHEMAFULL community graph and default workspace settings.',
        metadata: { engine: 'surrealdb-v4' },
        created_at: time::now()
      };
    `)
    .collect()
}
