CREATE TABLE admin_setting_sections (
  key TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  icon TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

INSERT INTO admin_setting_sections (key, title, subtitle, icon, sort_order) VALUES
  ('general', 'General', 'Identity, timezone & maintenance', 'sliders-horizontal', 10),
  ('access', 'Access & Security', 'Sign-ups, roles & sessions', 'shield-check', 20),
  ('policies', 'Policies & Media', 'Legal links & profile uploads', 'file-text', 30);

ALTER TABLE admin_settings ADD COLUMN section TEXT NOT NULL DEFAULT 'general';
ALTER TABLE admin_settings ADD COLUMN group_label TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_settings ADD COLUMN label TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_settings ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_settings ADD COLUMN input_type TEXT NOT NULL DEFAULT 'text';
ALTER TABLE admin_settings ADD COLUMN options_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE admin_settings ADD COLUMN placeholder TEXT NOT NULL DEFAULT '';
ALTER TABLE admin_settings ADD COLUMN icon TEXT NOT NULL DEFAULT 'sliders-horizontal';
ALTER TABLE admin_settings ADD COLUMN min_val INTEGER;
ALTER TABLE admin_settings ADD COLUMN max_val INTEGER;
ALTER TABLE admin_settings ADD COLUMN is_required INTEGER NOT NULL DEFAULT 0;
ALTER TABLE admin_settings ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;

-- Remove unwired placeholder keys so every row in admin_settings is real and active
DELETE FROM admin_settings WHERE key NOT IN (
  'site_name', 'site_tagline', 'site_description', 'support_email',
  'default_timezone', 'maintenance_mode', 'maintenance_message',
  'allow_registration', 'require_invite_code', 'default_role',
  'min_password_length', 'session_ttl_days', 'max_sessions_per_user',
  'terms_url', 'privacy_url', 'code_of_conduct_url',
  'allow_custom_avatars', 'allow_profile_banners'
);

-- General · Identity
UPDATE admin_settings SET
  section = 'general', group_label = 'Identity',
  label = 'Workspace name',
  description = 'Shown across page titles and sign-in screens.',
  input_type = 'text', placeholder = 'Workspace name', icon = 'house',
  is_required = 1, sort_order = 10
WHERE key = 'site_name';

UPDATE admin_settings SET
  section = 'general', group_label = 'Identity',
  label = 'Tagline',
  description = 'Short line displayed beneath the sign-in heading.',
  input_type = 'text', placeholder = 'A short greeting or motto', icon = 'sparkle',
  is_required = 0, sort_order = 20
WHERE key = 'site_tagline';

UPDATE admin_settings SET
  section = 'general', group_label = 'Identity',
  label = 'Welcome description',
  description = 'Shown to visitors on the registration page.',
  input_type = 'textarea', placeholder = 'What is this community about?', icon = 'note-pencil',
  is_required = 0, sort_order = 30
WHERE key = 'site_description';

UPDATE admin_settings SET
  section = 'general', group_label = 'Identity',
  label = 'Support email',
  description = 'Linked on sign-in and sign-up screens for help.',
  input_type = 'email', placeholder = 'help@example.com', icon = 'envelope',
  is_required = 0, sort_order = 40
WHERE key = 'support_email';

UPDATE admin_settings SET
  section = 'general', group_label = 'Identity',
  label = 'Default timezone',
  description = 'Assigned to newly registered member accounts.',
  input_type = 'select',
  options_json = '["UTC","America/Los_Angeles","America/Denver","America/Chicago","America/New_York","Europe/London","Europe/Paris","Europe/Berlin","Europe/Copenhagen","Asia/Tokyo","Asia/Singapore","Australia/Sydney"]',
  placeholder = '', icon = 'globe',
  is_required = 1, sort_order = 50
WHERE key = 'default_timezone';

-- General · Availability
UPDATE admin_settings SET
  section = 'general', group_label = 'Availability',
  label = 'Maintenance mode',
  description = 'Shows a notice on sign-in and pauses new sign-ups.',
  input_type = 'toggle', placeholder = '', icon = 'wrench',
  is_required = 0, sort_order = 60
WHERE key = 'maintenance_mode';

UPDATE admin_settings SET
  section = 'general', group_label = 'Availability',
  label = 'Maintenance message',
  description = 'Displayed when maintenance mode is turned on.',
  input_type = 'text', placeholder = 'We will be back shortly.', icon = 'megaphone',
  is_required = 0, sort_order = 70
WHERE key = 'maintenance_message';

-- Access · Registration
UPDATE admin_settings SET
  section = 'access', group_label = 'Registration',
  label = 'Open registration',
  description = 'Allow visitors to create new local accounts.',
  input_type = 'toggle', placeholder = '', icon = 'user-plus',
  is_required = 0, sort_order = 10
WHERE key = 'allow_registration';

UPDATE admin_settings SET
  section = 'access', group_label = 'Registration',
  label = 'Require invite code',
  description = 'Limit sign-ups to members holding an active invite.',
  input_type = 'toggle', placeholder = '', icon = 'key',
  is_required = 0, sort_order = 20
WHERE key = 'require_invite_code';

UPDATE admin_settings SET
  section = 'access', group_label = 'Registration',
  label = 'Default member role',
  description = 'Applied when joining without a role-specific invite.',
  input_type = 'select',
  options_json = '["Member","Editorial","Themes","Design Lead","Steward","Maintainer"]',
  placeholder = '', icon = 'users',
  is_required = 1, sort_order = 30
WHERE key = 'default_role';

-- Access · Passwords & Sessions
UPDATE admin_settings SET
  section = 'access', group_label = 'Passwords & Sessions',
  label = 'Minimum password length',
  description = 'Enforced on sign-up, password changes, and resets.',
  input_type = 'number', placeholder = '8', icon = 'lock',
  min_val = 6, max_val = 64, is_required = 1, sort_order = 40
WHERE key = 'min_password_length';

UPDATE admin_settings SET
  section = 'access', group_label = 'Passwords & Sessions',
  label = 'Session lifetime (days)',
  description = 'How long sign-ins stay active before expiring.',
  input_type = 'number', placeholder = '30', icon = 'clock',
  min_val = 1, max_val = 365, is_required = 1, sort_order = 50
WHERE key = 'session_ttl_days';

UPDATE admin_settings SET
  section = 'access', group_label = 'Passwords & Sessions',
  label = 'Max sessions per member',
  description = 'Oldest devices sign out once a member passes this cap.',
  input_type = 'number', placeholder = '10', icon = 'shield',
  min_val = 1, max_val = 100, is_required = 1, sort_order = 60
WHERE key = 'max_sessions_per_user';

-- Policies · Legal & Guidelines
UPDATE admin_settings SET
  section = 'policies', group_label = 'Legal & Guidelines',
  label = 'Terms URL',
  description = 'Linked on sign-in and sign-up when provided.',
  input_type = 'url', placeholder = '/terms or https://…', icon = 'file-text',
  is_required = 0, sort_order = 10
WHERE key = 'terms_url';

UPDATE admin_settings SET
  section = 'policies', group_label = 'Legal & Guidelines',
  label = 'Privacy policy URL',
  description = 'Linked on sign-in and sign-up when provided.',
  input_type = 'url', placeholder = '/privacy or https://…', icon = 'eye',
  is_required = 0, sort_order = 20
WHERE key = 'privacy_url';

UPDATE admin_settings SET
  section = 'policies', group_label = 'Legal & Guidelines',
  label = 'Code of conduct URL',
  description = 'Community guidelines shown during onboarding.',
  input_type = 'url', placeholder = '/conduct or https://…', icon = 'flag',
  is_required = 0, sort_order = 30
WHERE key = 'code_of_conduct_url';

-- Policies · Profile Media
UPDATE admin_settings SET
  section = 'policies', group_label = 'Profile Media',
  label = 'Custom avatar uploads',
  description = 'Allow members to upload profile photos from Account.',
  input_type = 'toggle', placeholder = '', icon = 'image',
  is_required = 0, sort_order = 40
WHERE key = 'allow_custom_avatars';

UPDATE admin_settings SET
  section = 'policies', group_label = 'Profile Media',
  label = 'Profile banner uploads',
  description = 'Allow members to upload banner images from Account.',
  input_type = 'toggle', placeholder = '', icon = 'layout',
  is_required = 0, sort_order = 50
WHERE key = 'allow_profile_banners';
