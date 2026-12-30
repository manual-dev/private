import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface PulseItem {
  id: string
  app: string
  appHref: string
  group: 'talk' | 'read' | 'gather' | 'editions'
  title: string
  excerpt: string
  author: string
  avatar: string
  illus?: boolean
  time: string
  href: string
  meta: string
  image?: string
  audioTrack?: number
  statusTag?: { label: string; tone: 'done' | 'warn' | 'live' }
}

function parseJsonArray(raw: string): unknown[] {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function listHomeSavedIds(): Promise<Set<string>> {
  const [rows, err] = await sql<{ item_id: string }>`
    SELECT item_id FROM homepage_saved
  `
  if (err) {
    throw err
  }
  return new Set(rows.map((r) => r.item_id))
}

export async function listPulseItems(): Promise<PulseItem[]> {
  const [
    [forumRows],
    [blogRows],
    [socialRows],
    [wikiRows],
    [marketRows],
    [eventRows]
  ] = await Promise.all([
    sql<{
      id: string
      title: string
      preview: string
      time_label: string
      kind: string
      author_name: string
      avatar: string
      illustrated: number
    }>`
      SELECT t.id, t.title, t.preview, t.time_label, t.kind,
             m.name AS author_name, m.avatar, m.illustrated
      FROM forum_threads t
      JOIN users m ON m.id = t.author_id
      ORDER BY t.created_at DESC
      LIMIT 2
    `,
    sql<{
      id: string
      slug: string
      title: string
      excerpt: string
      date_label: string
      read_min: number
      category: string
      image: string
      author_name: string
      avatar: string
      illustrated: number
    }>`
      SELECT p.id, p.slug, p.title, p.excerpt, p.date_label, p.read_min,
             p.category, p.image, a.name AS author_name, a.avatar, a.illustrated
      FROM blog_posts p
      JOIN users a ON a.id = p.author_id
      ORDER BY p.published_at DESC
      LIMIT 2
    `,
    sql<{
      id: string
      text: string
      time_label: string
      author_name: string
      avatar: string
      illustrated: number
    }>`
      SELECT p.id, p.text, p.time_label,
             m.name AS author_name, m.avatar, m.illustrated
      FROM social_posts p
      JOIN users m ON m.id = p.author_id
      ORDER BY p.sort_order ASC
      LIMIT 1
    `,
    sql<{
      id: string
      title: string
      folder: string
      status: string
      updated_at: string
      author_name: string
      avatar: string
      illus: number
    }>`
      SELECT p.id, p.title, p.folder, p.status, p.updated_at,
             m.name AS author_name, m.avatar, m.illustrated AS illus
      FROM wiki_pages p
      JOIN users m ON m.id = p.author_id
      ORDER BY CASE WHEN p.status = 'stale' THEN 0 ELSE 1 END, p.updated_at DESC
      LIMIT 1
    `,
    sql<{
      id: string
      title: string
      flaws: string
      mode: string
      price_usd: number
      images_json: string
      seller_name: string
      avatar: string
      illus: number
    }>`
      SELECT l.id, l.title, l.flaws, l.mode, l.price_usd, l.images_json,
             s.name AS seller_name, s.avatar, s.illustrated AS illus
      FROM marketplace_listings l
      JOIN users s ON s.id = l.seller_id
      WHERE l.mode != 'iso'
      ORDER BY l.posted_at DESC
      LIMIT 1
    `,
    sql<{
      id: string
      title: string
      desc: string
      format: string
      price: string
      image: string
      start_iso: string
      host_name: string
      avatar: string
      illus: number
    }>`
      SELECT e.id, e.title, e.desc, e.format, e.price, e.image, e.start_iso,
             m.name AS host_name, m.avatar, m.illustrated AS illus
      FROM events_items e
      JOIN users m ON m.id = e.host_id
      ORDER BY e.start_iso ASC
      LIMIT 1
    `
  ])

  const items: PulseItem[] = []

  if (forumRows[0]) {
    const f = forumRows[0]
    items.push({
      id: `p-forum-${f.id}`,
      app: 'Forum',
      appHref: '/forum',
      group: 'talk',
      title: f.title,
      excerpt: f.preview,
      author: f.author_name,
      avatar: f.avatar,
      illus: f.illustrated === 1,
      time: f.time_label,
      href: `/forum/${encodeURIComponent(f.id)}`,
      meta: `Forum · ${f.kind}`
    })
  }

  if (blogRows[0]) {
    const b = blogRows[0]
    items.push({
      id: `p-blog-${b.id}`,
      app: 'Blog',
      appHref: '/blog',
      group: 'read',
      title: b.title,
      excerpt: b.excerpt,
      author: b.author_name,
      avatar: b.avatar,
      illus: b.illustrated === 1,
      time: b.date_label,
      href: `/blog/${encodeURIComponent(b.slug)}`,
      meta: `${b.read_min} min read · ${b.category}`,
      image: b.image || undefined
    })
  }

  if (socialRows[0]) {
    const s = socialRows[0]
    items.push({
      id: `p-social-${s.id}`,
      app: 'Social',
      appHref: '/social',
      group: 'talk',
      title: `Short note from ${s.author_name}`,
      excerpt: s.text,
      author: s.author_name,
      avatar: s.avatar,
      illus: s.illustrated === 1,
      time: s.time_label,
      href: `/social/post/${encodeURIComponent(s.id)}`,
      meta: 'Stream'
    })
  }

  if (wikiRows[0]) {
    const w = wikiRows[0]
    items.push({
      id: `p-wiki-${w.id}`,
      app: 'Wiki',
      appHref: '/wiki',
      group: 'read',
      title: w.title,
      excerpt:
        w.status === 'stale'
          ? `Flagged for review in ${w.folder}. Last updated ${w.updated_at}.`
          : `Updated ${w.updated_at} in ${w.folder}.`,
      author: w.author_name,
      avatar: w.avatar,
      illus: w.illus === 1,
      time: w.updated_at,
      href: `/wiki/page/${encodeURIComponent(w.id)}`,
      meta: `Handbook · ${w.folder}`,
      statusTag:
        w.status === 'stale'
          ? { label: 'Needs review', tone: 'warn' }
          : { label: 'Verified', tone: 'done' }
    })
  }

  if (marketRows[0]) {
    const m = marketRows[0]
    const imgs = parseJsonArray(m.images_json)
    items.push({
      id: `p-market-${m.id}`,
      app: 'Marketplace',
      appHref: '/marketplace',
      group: 'editions',
      title: m.title,
      excerpt: m.flaws,
      author: m.seller_name,
      avatar: m.avatar,
      illus: m.illus === 1,
      time: m.mode,
      href: `/marketplace/item/${encodeURIComponent(m.id)}`,
      meta: m.mode === 'free' ? 'Free' : `$${m.price_usd}`,
      image: typeof imgs[0] === 'string' ? imgs[0] : undefined,
      statusTag:
        m.mode === 'digital'
          ? { label: 'DRM-Free', tone: 'done' }
          : undefined
    })
  }

  if (eventRows[0]) {
    const e = eventRows[0]
    items.push({
      id: `p-event-${e.id}`,
      app: 'Events',
      appHref: '/events',
      group: 'gather',
      title: e.title,
      excerpt: e.desc,
      author: e.host_name,
      avatar: e.avatar,
      illus: e.illus === 1,
      time: new Date(e.start_iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      }),
      href: `/events/${encodeURIComponent(e.id)}`,
      meta: `${e.format} · ${e.price}`,
      image: e.image || undefined,
      audioTrack: 1
    })
  }

  return items
}

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const itemId =
    typeof data.itemId === 'string'
      ? data.itemId.trim().slice(0, 120)
      : ''
  if (!itemId) {
    return
  }

  const [rows] = await sql<{ item_id: string }>`
    SELECT item_id FROM homepage_saved WHERE item_id = ${itemId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM homepage_saved WHERE item_id = ${itemId}`
    return
  }
  await sql`INSERT INTO homepage_saved (item_id) VALUES (${itemId})`
}
