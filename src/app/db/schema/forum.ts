import { t, table } from 'surqlize'

export const forum_board = table('forum_board', {
  slug: t.string(),
  name: t.string(),
  description: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const forum_thread = table('forum_thread', {
  num: t.string(),
  board: t.record('forum_board'),
  author: t.record('user'),
  kind: t.union([
    t.literal('discussion'),
    t.literal('question'),
    t.literal('rfc'),
    t.literal('release')
  ]),
  title: t.string(),
  body: t.string(),
  preview: t.string(),
  pinned: t.bool(),
  locked: t.bool(),
  solved: t.bool(),
  views: t.number(),
  votes: t.number(),
  reply_count: t.number(),
  read_min: t.number(),
  figure_src: t.option(t.string()),
  figure_alt: t.option(t.string()),
  figure_caption: t.option(t.string()),
  code_filename: t.option(t.string()),
  code_language: t.option(t.string()),
  code_body: t.option(t.string()),
  created_at: t.date(),
  updated_at: t.date()
})

export const forum_reply = table('forum_reply', {
  thread: t.record('forum_thread'),
  author: t.record('user'),
  parent: t.option(t.record('forum_reply')),
  body: t.string(),
  is_solution: t.bool(),
  votes: t.number(),
  sort_order: t.number(),
  created_at: t.date()
})

export const forum_poll = table('forum_poll', {
  thread: t.record('forum_thread'),
  question: t.string(),
  status_label: t.string(),
  closes_in: t.string(),
  options: t.array(t.object({})),
  created_at: t.date()
})
