import { t, table } from 'surqlize'

export const hangout_room = table('hangout_room', {
  host: t.record('user'),
  name: t.string(),
  vibe: t.string(),
  status: t.string(),
  yt_id: t.string(),
  nocookie: t.bool(),
  thumb: t.string(),
  now_playing: t.string(),
  duration_sec: t.number(),
  elapsed_sec: t.number(),
  started_at: t.date(),
  description: t.string(),
  pinned: t.string(),
  intermission: t.bool(),
  intermission_note: t.string(),
  slow_mode: t.number(),
  emoji_only: t.bool(),
  quiet_count: t.number(),
  topics: t.array(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})

export const hangout_message = table('hangout_message', {
  room: t.record('hangout_room'),
  author: t.option(t.record('user')),
  body: t.string(),
  spoiler: t.bool(),
  reply_to: t.option(t.record('hangout_message')),
  is_system: t.bool(),
  sort_order: t.number(),
  created_at: t.date()
})

export const hangout_moment = table('hangout_moment', {
  room: t.record('hangout_room'),
  author: t.record('user'),
  time_sec: t.number(),
  note: t.string(),
  created_at: t.date()
})

export const hangout_poll = table('hangout_poll', {
  room: t.record('hangout_room'),
  question: t.string(),
  options: t.array(t.object({})),
  created_at: t.date()
})

export const hangout_queue_item = table('hangout_queue_item', {
  room: t.record('hangout_room'),
  author: t.record('user'),
  title: t.string(),
  duration_sec: t.number(),
  votes: t.number(),
  status: t.string(),
  yt_id: t.option(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})
