import { edge, t } from 'surqlize'

// Single-target graph edges
export const attends = edge('user', 'attends', 'event', {
  status: t.union([
    t.literal('host'),
    t.literal('going'),
    t.literal('maybe'),
    t.literal('interested'),
    t.literal('waitlist')
  ]),
  plus_one: t.number(),
  show_card: t.bool(),
  note: t.string(),
  reminder: t.bool(),
  created_at: t.date()
})

export const edited = edge('user', 'edited', 'wiki_page', {
  summary: t.string(),
  rev: t.number(),
  created_at: t.date()
})

export const follows = edge('user', 'follows', 'user', {
  created_at: t.date()
})

export const joined_room = edge('user', 'joined_room', 'hangout_room', {
  created_at: t.date()
})

export const links_to = edge('wiki_page', 'links_to', 'wiki_page', {
  label: t.string(),
  created_at: t.date()
})

export const member_of = edge('user', 'member_of', 'chat_channel', {
  role: t.union([
    t.literal('owner'),
    t.literal('moderator'),
    t.literal('member')
  ]),
  created_at: t.date()
})

export const offered = edge('user', 'offered', 'marketplace_listing', {
  amount: t.number(),
  message: t.string(),
  status: t.union([
    t.literal('pending'),
    t.literal('accepted'),
    t.literal('declined'),
    t.literal('withdrawn')
  ]),
  created_at: t.date()
})

// Polymorphic multi-target edges — Surqlize 0.1.0 takes a single endpoint table
// name, so passing undefined lets runtime RecordId validation accept any allowed
// target table while SurrealDB's .surql IN/OUT schema enforces the exact union.
const ANY_TABLE = undefined as unknown as string

export const bookmarked = edge('user', 'bookmarked', ANY_TABLE, {
  created_at: t.date()
})

export const mentions = edge(ANY_TABLE, 'mentions', 'user', {
  created_at: t.date()
})

export const reacted = edge('user', 'reacted', ANY_TABLE, {
  emoji: t.string(),
  created_at: t.date()
})

export const read_state = edge('user', 'read_state', ANY_TABLE, {
  last_read_at: t.date()
})

export const replied_to = edge(ANY_TABLE, 'replied_to', ANY_TABLE, {
  created_at: t.date()
})

export const subscribes = edge('user', 'subscribes', ANY_TABLE, {
  created_at: t.date()
})

export const tagged = edge(ANY_TABLE, 'tagged', 'tag', {
  created_at: t.date()
})

export const voted = edge('user', 'voted', ANY_TABLE, {
  option_id: t.option(t.string()),
  created_at: t.date()
})
