import { t, table } from 'surqlize'

export const admin_config = table('admin_config', {
  site_name: t.string(),
  site_tagline: t.string(),
  site_description: t.string(),
  support_email: t.string(),
  default_timezone: t.string(),
  maintenance_mode: t.bool(),
  maintenance_message: t.string(),
  allow_registration: t.bool(),
  require_invite_code: t.bool(),
  default_role: t.string(),
  min_password_length: t.number(),
  session_ttl_days: t.number(),
  max_sessions_per_user: t.number(),
  allow_custom_avatars: t.bool(),
  allow_profile_banners: t.bool(),
  terms_url: t.string(),
  privacy_url: t.string(),
  code_of_conduct_url: t.string(),
  updated_at: t.date(),
  updated_by: t.option(t.record('user'))
})

export const admin_setting_section = table('admin_setting_section', {
  key: t.string(),
  title: t.string(),
  subtitle: t.string(),
  icon: t.string(),
  sort_order: t.number()
})

export const admin_setting = table('admin_setting', {
  key: t.string(),
  value: t.string(),
  section: t.string(),
  group_label: t.string(),
  label: t.string(),
  description: t.string(),
  input_type: t.union([
    t.literal('text'),
    t.literal('textarea'),
    t.literal('email'),
    t.literal('url'),
    t.literal('number'),
    t.literal('select'),
    t.literal('toggle')
  ]),
  options: t.array(t.string()),
  placeholder: t.string(),
  icon: t.string(),
  min_val: t.option(t.number()),
  max_val: t.option(t.number()),
  is_required: t.bool(),
  sort_order: t.number(),
  updated_at: t.date(),
  updated_by: t.option(t.record('user'))
})

export const admin_invite = table('admin_invite', {
  code: t.string(),
  role: t.string(),
  email: t.option(t.string()),
  max_uses: t.number(),
  uses: t.number(),
  note: t.string(),
  expires_at: t.option(t.date()),
  revoked_at: t.option(t.date()),
  created_by: t.option(t.record('user')),
  created_at: t.date()
})

export const admin_audit_log = table('admin_audit_log', {
  actor: t.option(t.record('user')),
  actor_name: t.string(),
  actor_handle: t.string(),
  action: t.string(),
  category: t.string(),
  target_type: t.string(),
  target_id: t.string(),
  target_label: t.string(),
  summary: t.string(),
  metadata: t.object({}),
  created_at: t.date()
})
