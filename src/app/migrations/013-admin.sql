ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE users ADD COLUMN last_seen_at INTEGER;

UPDATE users SET is_admin = 1 WHERE id IN ('daniel');
UPDATE users SET last_seen_at = created_at WHERE last_seen_at IS NULL;

CREATE TABLE admin_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL
) STRICT;

CREATE TABLE admin_invites (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'Member',
  max_uses INTEGER NOT NULL DEFAULT 1,
  uses INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER,
  revoked_at INTEGER
) STRICT;

CREATE INDEX idx_admin_invites_created_at ON admin_invites(created_at DESC);

CREATE TABLE admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_handle TEXT NOT NULL,
  action TEXT NOT NULL,
  category TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  target_label TEXT NOT NULL,
  summary TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
) STRICT;

CREATE INDEX idx_admin_audit_created_at ON admin_audit_logs(created_at DESC);
CREATE INDEX idx_admin_audit_category ON admin_audit_logs(category);
CREATE INDEX idx_admin_audit_actor_id ON admin_audit_logs(actor_id);

INSERT INTO admin_settings (key, value, updated_at, updated_by) VALUES
  ('site_name', 'dforum', 1735400000, 'daniel'),
  ('site_tagline', 'Calm software for curious communities.', 1735400000, 'daniel'),
  ('site_description', 'A quiet, high-signal workspace for discussions, rooms, writing, events, and shared notes.', 1735400000, 'daniel'),
  ('site_url', '', 1735400000, 'daniel'),
  ('support_email', 'hello@example.com', 1735400000, 'daniel'),
  ('default_timezone', 'UTC', 1735400000, 'daniel'),
  ('maintenance_mode', 'false', 1735400000, 'daniel'),
  ('maintenance_message', 'Scheduled maintenance in progress. We will be back shortly.', 1735400000, 'daniel'),
  ('allow_registration', 'true', 1735400000, 'daniel'),
  ('require_invite_code', 'false', 1735400000, 'daniel'),
  ('default_role', 'Member', 1735400000, 'daniel'),
  ('min_password_length', '8', 1735400000, 'daniel'),
  ('session_ttl_days', '30', 1735400000, 'daniel'),
  ('max_sessions_per_user', '10', 1735400000, 'daniel'),
  ('allow_handle_changes', 'true', 1735400000, 'daniel'),
  ('default_theme_mode', 'dark', 1735400000, 'daniel'),
  ('default_density', 'comfortable', 1735400000, 'daniel'),
  ('show_public_directory', 'true', 1735400000, 'daniel'),
  ('allow_custom_avatars', 'true', 1735400000, 'daniel'),
  ('allow_profile_banners', 'true', 1735400000, 'daniel'),
  ('digest_enabled', 'true', 1735400000, 'daniel'),
  ('digest_cadence', 'weekly', 1735400000, 'daniel'),
  ('notify_new_members', 'true', 1735400000, 'daniel'),
  ('notify_flagged_items', 'true', 1735400000, 'daniel'),
  ('sender_name', 'dforum Team', 1735400000, 'daniel'),
  ('sender_email', 'noreply@example.com', 1735400000, 'daniel'),
  ('quiet_hours_start', '22:00', 1735400000, 'daniel'),
  ('quiet_hours_end', '08:00', 1735400000, 'daniel'),
  ('max_upload_mb', '25', 1735400000, 'daniel'),
  ('allowed_mime_groups', 'images,documents,audio', 1735400000, 'daniel'),
  ('auto_optimize_images', 'true', 1735400000, 'daniel'),
  ('storage_quota_gb', '20', 1735400000, 'daniel'),
  ('terms_url', '', 1735400000, 'daniel'),
  ('privacy_url', '', 1735400000, 'daniel'),
  ('code_of_conduct_url', '', 1735400000, 'daniel'),
  ('data_retention_days', '365', 1735400000, 'daniel'),
  ('require_policy_ack', 'false', 1735400000, 'daniel');

INSERT INTO admin_invites (
  id, code, email, role, max_uses, uses, note, created_by, created_at, expires_at, revoked_at
) VALUES
  ('inv-seed-stewards', 'STEWARD-WELCOME', NULL, 'Editorial', 5, 1, 'Founding editors onboarding batch', 'daniel', 1735400000, 1893456000, NULL),
  ('inv-seed-design', 'TYPE-STUDIO-24', 'guest@example.com', 'Member', 1, 0, 'Design systems workshop guest', 'daniel', 1735313600, 1893456000, NULL);

INSERT INTO admin_audit_logs (
  id, actor_id, actor_name, actor_handle, action, category, target_type, target_id, target_label, summary, metadata, created_at
) VALUES
  ('aud-seed-1', 'daniel', 'Daniel Okafor', '@dokafor', 'admin.bootstrap', 'security', 'user', 'daniel', '@dokafor', 'Initialized admin console and granted maintainer admin access.', '{"role":"Maintainer"}', 1735400000),
  ('aud-seed-2', 'daniel', 'Daniel Okafor', '@dokafor', 'settings.initialized', 'settings', 'settings', 'global', 'Workspace settings', 'Seeded default workspace, access, notification, and storage policies.', '{"sections":6}', 1735400005),
  ('aud-seed-3', 'daniel', 'Daniel Okafor', '@dokafor', 'invite.created', 'invites', 'invite', 'inv-seed-stewards', 'STEWARD-WELCOME', 'Created onboarding invite code for Editorial role (5 uses).', '{"maxUses":5,"role":"Editorial"}', 1735400010);
