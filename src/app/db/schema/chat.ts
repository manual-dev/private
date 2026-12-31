import { t, table } from 'surqlize'

export const chat_channel = table('chat_channel', {
  slug: t.string(),
  name: t.string(),
  topic: t.string(),
  kind: t.string(),
  member_id: t.option(t.record('user')),
  typing_text: t.option(t.string()),
  live_huddle_count: t.number(),
  date_label: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const chat_message = table('chat_message', {
  channel: t.record('chat_channel'),
  author: t.record('user'),
  body: t.string(),
  kind: t.string(),
  decision_status: t.option(t.string()),
  pinned: t.bool(),
  edited: t.bool(),
  quote: t.option(t.object({})),
  media: t.array(t.object({})),
  code: t.option(t.object({})),
  file: t.option(t.object({})),
  mention_ids: t.array(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})

export const chat_poll = table('chat_poll', {
  message: t.record('chat_message'),
  question: t.string(),
  options: t.array(t.object({})),
  created_at: t.date()
})
