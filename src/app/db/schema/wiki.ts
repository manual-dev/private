import { t, table } from 'surqlize'

export const wiki_page = table('wiki_page', {
  slug: t.string(),
  title: t.string(),
  folder: t.string(),
  author: t.record('user'),
  body: t.string(),
  status: t.union([
    t.literal('verified'),
    t.literal('stale'),
    t.literal('draft')
  ]),
  pinned: t.bool(),
  banner: t.string(),
  is_custom: t.bool(),
  rev: t.number(),
  updated_at: t.date(),
  created_at: t.date()
})

export const wiki_revision = table('wiki_revision', {
  page: t.record('wiki_page'),
  rev_id: t.string(),
  rev_order: t.number(),
  author: t.record('user'),
  note: t.string(),
  body: t.string(),
  created_at: t.date()
})
