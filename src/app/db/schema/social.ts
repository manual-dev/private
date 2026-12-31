import { t, table } from 'surqlize'

export const social_topic = table('social_topic', {
  tag: t.string(),
  category: t.string(),
  posts: t.number(),
  trend: t.number()
})

export const social_post = table('social_post', {
  author: t.record('user'),
  body: t.string(),
  is_arrival: t.bool(),
  pinned: t.bool(),
  reposted_by: t.option(t.record('user')),
  likes: t.number(),
  reposts: t.number(),
  reply_count: t.number(),
  photos: t.option(t.array(t.object({}))),
  swatches: t.option(t.array(t.object({}))),
  code: t.option(t.object({})),
  quote: t.option(t.object({})),
  link: t.option(t.object({})),
  thread_notes: t.option(t.array(t.object({}))),
  sort_order: t.number(),
  created_at: t.date()
})

export const social_reply = table('social_reply', {
  post: t.record('social_post'),
  author: t.record('user'),
  body: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const social_poll = table('social_poll', {
  post: t.record('social_post'),
  question: t.string(),
  closes_in: t.string(),
  options: t.array(t.object({})),
  created_at: t.date()
})
