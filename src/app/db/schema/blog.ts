import { t, table } from 'surqlize'

export const blog_series = table('blog_series', {
  title: t.string(),
  description: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const blog_post = table('blog_post', {
  slug: t.string(),
  author: t.record('user'),
  title: t.string(),
  excerpt: t.string(),
  body: t.string(),
  category: t.string(),
  status: t.string(),
  featured: t.bool(),
  read_min: t.number(),
  series: t.option(t.record('blog_series')),
  series_part: t.option(t.number()),
  image: t.string(),
  image_caption: t.option(t.string()),
  alt: t.string(),
  tags: t.array(t.string()),
  blocks: t.array(t.object({})),
  likes: t.number(),
  comment_count: t.number(),
  published_at: t.date(),
  created_at: t.date()
})

export const blog_comment = table('blog_comment', {
  post: t.record('blog_post'),
  author: t.record('user'),
  body: t.string(),
  likes: t.number(),
  sort_order: t.number(),
  created_at: t.date()
})
