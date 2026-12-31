import { t, table } from 'surqlize'

export const user = table('user', {
  email: t.option(t.string()),
  name: t.string(),
  handle: t.string(),
  role: t.string(),
  avatar: t.string(),
  banner: t.string(),
  bio: t.string(),
  location: t.string(),
  tz: t.string(),
  joined: t.string(),
  website: t.option(t.string()),
  response_time: t.option(t.string()),
  completed: t.option(t.number()),
  online: t.bool(),
  presence: t.string(),
  mood: t.string(),
  illustrated: t.bool(),
  show_in_directory: t.bool(),
  show_city: t.bool(),
  auto_veil_spoilers: t.bool(),
  read_receipts: t.bool(),
  notify_mentions: t.bool(),
  notify_events: t.bool(),
  notify_wiki: t.bool(),
  verified: t.option(t.bool()),
  is_admin: t.option(t.bool()),
  status: t.string(),
  token_version: t.option(t.number()),
  created_at: t.option(t.date()),
  last_seen_at: t.option(t.date())
})

export const auth_session = table('auth_session', {
  user: t.record('user'),
  jti: t.string(),
  token_version: t.number(),
  label: t.string(),
  created_at: t.date(),
  expires_at: t.date(),
  revoked_at: t.option(t.date())
})

export const auth_pending = table('auth_pending', {
  user: t.record('user'),
  created_at: t.date(),
  expires_at: t.date()
})

export const notification = table('notification', {
  recipient: t.record('user'),
  actor: t.option(t.record('user')),
  kind: t.string(),
  title: t.string(),
  href: t.string(),
  read: t.bool(),
  created_at: t.date()
})

export const tag = table('tag', {
  slug: t.string(),
  label: t.string(),
  color: t.string(),
  created_at: t.date()
})

export const upload = table('upload', {
  owner: t.option(t.record('user')),
  url: t.string(),
  filename: t.string(),
  mime: t.string(),
  size: t.number(),
  created_at: t.date()
})
