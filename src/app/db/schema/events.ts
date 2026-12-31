import { t, table } from 'surqlize'

export const event = table('event', {
  host: t.record('user'),
  title: t.string(),
  description: t.string(),
  format: t.string(),
  topic: t.string(),
  starts_at: t.date(),
  ends_at: t.option(t.date()),
  duration_min: t.number(),
  city: t.option(t.string()),
  venue: t.option(t.string()),
  platform: t.option(t.string()),
  lat: t.option(t.number()),
  lng: t.option(t.number()),
  capacity: t.number(),
  going_count: t.number(),
  price: t.string(),
  access: t.array(t.string()),
  image: t.string(),
  run_of_show: t.array(t.object({})),
  created_at: t.date()
})

export const event_question = table('event_question', {
  event: t.record('event'),
  author: t.record('user'),
  body: t.string(),
  upvotes: t.number(),
  answer: t.option(t.string()),
  answered_at: t.option(t.date()),
  created_at: t.date()
})
