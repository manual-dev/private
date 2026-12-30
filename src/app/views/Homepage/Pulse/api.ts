import { asRoot, rawId, recordId, surql, surqlBatch, surqlOne } from '#database'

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
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown }>`
      SELECT out FROM bookmarked WHERE record::tb(out) = 'homepage_item'
    `
  )
  if (err) {
    throw err
  }
  return new Set(rows.map((r) => rawId(r.out)))
}

export async function listPulseItems(): Promise<PulseItem[]> {
  const [results, err] = await surqlBatch`
    SELECT id, title, preview, time_label, kind, author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
    FROM forum_thread ORDER BY created_at DESC LIMIT 2;
    SELECT id, slug, title, excerpt, date_label, read_min, category, image, author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
    FROM blog_post ORDER BY published_at DESC LIMIT 2;
    SELECT id, text, time_label, author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
    FROM social_post LIMIT 1;
    SELECT id, title, folder, status, updated_at, author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
    FROM wiki_page ORDER BY updated_at DESC LIMIT 1;
    SELECT id, title, flaws, mode, price_usd, price, images, images_json, seller.name AS seller_name, seller.avatar AS avatar, seller.illustrated AS illustrated
    FROM marketplace_listing WHERE mode != 'iso' ORDER BY posted_at DESC LIMIT 1;
    SELECT id, title, desc, description, format, price, image, start_iso, host.name AS host_name, host.avatar AS avatar, host.illustrated AS illustrated
    FROM event ORDER BY start_iso ASC LIMIT 1;
  `
  if (err) {
    throw err
  }
  const forumRows = (results[0] ?? []) as Array<Record<string, unknown>>
  const blogRows = (results[1] ?? []) as Array<Record<string, unknown>>
  const socialRows = (results[2] ?? []) as Array<Record<string, unknown>>
  const wikiRows = (results[3] ?? []) as Array<Record<string, unknown>>
  const marketRows = (results[4] ?? []) as Array<Record<string, unknown>>
  const eventRows = (results[5] ?? []) as Array<Record<string, unknown>>

  const items: PulseItem[] = []

  if (forumRows[0]) {
    const f = forumRows[0]
    const id = rawId(f.id)
    items.push({
      id: `p-forum-${id}`,
      app: 'Forum',
      appHref: '/forum',
      group: 'talk',
      title: String(f.title ?? ''),
      excerpt: String(f.preview ?? ''),
      author: String(f.author_name ?? ''),
      avatar: String(f.avatar ?? ''),
      illus: f.illustrated === true || Number(f.illustrated) === 1,
      time: String(f.time_label ?? ''),
      href: `/forum/${encodeURIComponent(id)}`,
      meta: `Forum · ${String(f.kind ?? '')}`
    })
  }

  if (blogRows[0]) {
    const b = blogRows[0]
    const id = rawId(b.id)
    items.push({
      id: `p-blog-${id}`,
      app: 'Blog',
      appHref: '/blog',
      group: 'read',
      title: String(b.title ?? ''),
      excerpt: String(b.excerpt ?? ''),
      author: String(b.author_name ?? ''),
      avatar: String(b.avatar ?? ''),
      illus: b.illustrated === true || Number(b.illustrated) === 1,
      time: String(b.date_label ?? ''),
      href: `/blog/${encodeURIComponent(String(b.slug ?? id))}`,
      meta: `${Number(b.read_min ?? 3)} min read · ${String(b.category ?? '')}`,
      image: b.image ? String(b.image) : undefined
    })
  }

  if (socialRows[0]) {
    const s = socialRows[0]
    const id = rawId(s.id)
    items.push({
      id: `p-social-${id}`,
      app: 'Social',
      appHref: '/social',
      group: 'talk',
      title: `Short note from ${String(s.author_name ?? 'member')}`,
      excerpt: String(s.text ?? ''),
      author: String(s.author_name ?? ''),
      avatar: String(s.avatar ?? ''),
      illus: s.illustrated === true || Number(s.illustrated) === 1,
      time: String(s.time_label ?? ''),
      href: `/social/post/${encodeURIComponent(id)}`,
      meta: 'Stream'
    })
  }

  if (wikiRows[0]) {
    const w = wikiRows[0]
    const id = rawId(w.id)
    const folder = String(w.folder ?? 'Start Here')
    const updatedAt = String(w.updated_at ?? '')
    items.push({
      id: `p-wiki-${id}`,
      app: 'Wiki',
      appHref: '/wiki',
      group: 'read',
      title: String(w.title ?? ''),
      excerpt:
        w.status === 'stale'
          ? `Flagged for review in ${folder}. Last updated ${updatedAt}.`
          : `Updated ${updatedAt} in ${folder}.`,
      author: String(w.author_name ?? ''),
      avatar: String(w.avatar ?? ''),
      illus: w.illustrated === true || Number(w.illustrated) === 1,
      time: updatedAt,
      href: `/wiki/page/${encodeURIComponent(id)}`,
      meta: `Handbook · ${folder}`,
      statusTag:
        w.status === 'stale'
          ? { label: 'Needs review', tone: 'warn' }
          : { label: 'Verified', tone: 'done' }
    })
  }

  if (marketRows[0]) {
    const m = marketRows[0]
    const id = rawId(m.id)
    const imgs = Array.isArray(m.images)
      ? m.images
      : parseJsonArray(String(m.images_json ?? '[]'))
    items.push({
      id: `p-market-${id}`,
      app: 'Marketplace',
      appHref: '/marketplace',
      group: 'editions',
      title: String(m.title ?? ''),
      excerpt: String(m.flaws ?? ''),
      author: String(m.seller_name ?? ''),
      avatar: String(m.avatar ?? ''),
      illus: m.illustrated === true || Number(m.illustrated) === 1,
      time: String(m.mode ?? 'sale'),
      href: `/marketplace/item/${encodeURIComponent(id)}`,
      meta: m.mode === 'free' ? 'Free' : `$${Number(m.price_usd ?? m.price ?? 0)}`,
      image: typeof imgs[0] === 'string' ? imgs[0] : undefined,
      statusTag:
        m.mode === 'digital'
          ? { label: 'DRM-Free', tone: 'done' }
          : undefined
    })
  }

  if (eventRows[0]) {
    const e = eventRows[0]
    const id = rawId(e.id)
    items.push({
      id: `p-event-${id}`,
      app: 'Events',
      appHref: '/events',
      group: 'gather',
      title: String(e.title ?? ''),
      excerpt: String(e.desc ?? e.description ?? ''),
      author: String(e.host_name ?? ''),
      avatar: String(e.avatar ?? ''),
      illus: e.illustrated === true || Number(e.illustrated) === 1,
      time: e.start_iso
        ? new Date(String(e.start_iso)).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          })
        : '',
      href: `/events/${encodeURIComponent(id)}`,
      meta: `${String(e.format ?? 'virtual')} · ${String(e.price ?? 'Free')}`,
      image: e.image ? String(e.image) : undefined,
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

  const meRec = recordId('user', 'devon')
  const itemRec = recordId('homepage_item', itemId)
  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: unknown }>`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
    `
    if (existing) {
      await surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${itemRec}`
      return
    }
    await surql`RELATE ${meRec}->bookmarked->${itemRec}`
  })
}
