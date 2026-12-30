import { sql } from '#database'

import type { ActionContext } from '../../../framework/jsx.ts'

export interface SpaceTile {
  label: string
  href: string
  note: string
  tone?: 'live' | 'accent'
}

export interface CatchupItem {
  id: string
  app: string
  text: string
  time: string
  href: string
}

export interface MemberMini {
  id: string
  name: string
  handle: string
  role: string
  note: string
  avatar: string
  illus?: boolean
}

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

export interface LiveDuoData {
  room: {
    id: string
    name: string
    desc: string
    thumb: string
    viewerCount: number
  } | null
  event: {
    id: string
    title: string
    desc: string
    image: string
    startIso: string
    going: boolean
  } | null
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

export async function listHomeDoneIds(): Promise<Set<string>> {
  const [rows, err] = await sql<{ item_id: string }>`
    SELECT item_id FROM homepage_catchup_done
  `
  if (err) {
    throw err
  }
  return new Set(rows.map((r) => r.item_id))
}

export async function getSpaceTiles(): Promise<SpaceTile[]> {
  const [
    [forumCount],
    [chatCount],
    [blogCount],
    [eventsNext],
    [hangoutsLive],
    [wikiStats],
    [marketCount]
  ] = await Promise.all([
    sql<{ cnt: number }>`SELECT COUNT(*) AS cnt FROM forum_threads`,
    sql<{
      cnt: number
    }>`SELECT COUNT(*) AS cnt FROM chat_conversations WHERE unread > 0 OR live_huddle_count > 0`,
    sql<{ cnt: number }>`SELECT COUNT(*) AS cnt FROM blog_posts`,
    sql<{
      start_iso: string
    }>`SELECT start_iso FROM events_items ORDER BY start_iso ASC LIMIT 1`,
    sql<{
      cnt: number
    }>`SELECT COUNT(*) AS cnt FROM hangouts_rooms WHERE status = 'live'`,
    sql<{ total: number; stale: number }>`
      SELECT COUNT(*) AS total,
             SUM(CASE WHEN status = 'stale' THEN 1 ELSE 0 END) AS stale
      FROM wiki_pages
    `,
    sql<{
      cnt: number
    }>`SELECT COUNT(*) AS cnt FROM marketplace_listings WHERE mode != 'iso'`
  ])

  const forumTotal = Number(forumCount[0]?.cnt ?? 0)
  const chatActive = Number(chatCount[0]?.cnt ?? 0)
  const blogTotal = Number(blogCount[0]?.cnt ?? 0)
  const liveRooms = Number(hangoutsLive[0]?.cnt ?? 0)
  const wikiTotal = Number(wikiStats[0]?.total ?? 0)
  const wikiStale = Number(wikiStats[0]?.stale ?? 0)
  const marketTotal = Number(marketCount[0]?.cnt ?? 0)
  const nextEventDate = eventsNext[0]?.start_iso
    ? new Date(eventsNext[0].start_iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    : 'Upcoming'

  return [
    { label: 'Forum', href: '/forum', note: `${forumTotal} threads` },
    {
      label: 'Chat',
      href: '/chat',
      note:
        chatActive > 0
          ? `${chatActive} rooms active`
          : 'All caught up',
      tone: chatActive > 0 ? 'accent' : undefined
    },
    { label: 'Social', href: '/social', note: 'Chronological' },
    { label: 'Blog', href: '/blog', note: `${blogTotal} posts` },
    {
      label: 'Events',
      href: '/events',
      note: `${nextEventDate} next up`
    },
    {
      label: 'Hangouts',
      href: '/hangouts',
      note: liveRooms > 0 ? `${liveRooms} live now` : 'Replays ready',
      tone: liveRooms > 0 ? 'live' : undefined
    },
    {
      label: 'Wiki',
      href: '/wiki',
      note:
        wikiStale > 0
          ? `${wikiTotal} docs · ${wikiStale} stale`
          : `${wikiTotal} verified docs`
    },
    { label: 'News', href: '/news', note: 'Morning edition' },
    {
      label: 'Marketplace',
      href: '/marketplace',
      note: `${marketTotal} active listings`
    }
  ]
}

export async function getLiveDuoData(): Promise<LiveDuoData> {
  const [[roomRows], [eventRows]] = await Promise.all([
    sql<{
      id: string
      name: string
      desc: string
      thumb: string
      viewers_json: string
      quiet_count: number
    }>`
      SELECT id, name, desc, thumb, viewers_json, quiet_count
      FROM hangouts_rooms
      WHERE status = 'live'
      ORDER BY sort_order ASC
      LIMIT 1
    `,
    sql<{
      id: string
      title: string
      desc: string
      image: string
      start_iso: string
      rsvp_status: string | null
    }>`
      SELECT e.id, e.title, e.desc, e.image, e.start_iso, r.status AS rsvp_status
      FROM events_items e
      LEFT JOIN events_rsvps r ON r.event_id = e.id
      ORDER BY e.start_iso ASC
      LIMIT 1
    `
  ])

  const room = roomRows[0]
    ? {
        id: roomRows[0].id,
        name: roomRows[0].name,
        desc: roomRows[0].desc,
        thumb: roomRows[0].thumb,
        viewerCount:
          parseJsonArray(roomRows[0].viewers_json).length +
          Number(roomRows[0].quiet_count)
      }
    : null

  const event = eventRows[0]
    ? {
        id: eventRows[0].id,
        title: eventRows[0].title,
        desc: eventRows[0].desc,
        image: eventRows[0].image,
        startIso: eventRows[0].start_iso,
        going: eventRows[0].rsvp_status === 'going'
      }
    : null

  return { room, event }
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

export async function listCatchupItems(): Promise<CatchupItem[]> {
  const [[forumRows], [hangoutRows], [eventRows], [wikiRows]] =
    await Promise.all([
      sql<{ id: string; title: string; time_label: string }>`
        SELECT id, title, time_label FROM forum_threads ORDER BY created_at DESC LIMIT 1
      `,
      sql<{ id: string; name: string; started_label: string }>`
        SELECT id, name, started_label FROM hangouts_rooms WHERE status = 'live' ORDER BY sort_order ASC LIMIT 1
      `,
      sql<{ id: string; title: string; start_iso: string }>`
        SELECT id, title, start_iso FROM events_items ORDER BY start_iso ASC LIMIT 1
      `,
      sql<{ id: string; title: string; updated_at: string }>`
        SELECT id, title, updated_at FROM wiki_pages WHERE status = 'stale' ORDER BY updated_at ASC LIMIT 1
      `
    ])

  const out: CatchupItem[] = []
  if (forumRows[0]) {
    out.push({
      id: `c-forum-${forumRows[0].id}`,
      app: 'Forum',
      text: forumRows[0].title,
      time: forumRows[0].time_label,
      href: `/forum/${encodeURIComponent(forumRows[0].id)}`
    })
  }
  if (hangoutRows[0]) {
    out.push({
      id: `c-hangout-${hangoutRows[0].id}`,
      app: 'Hangouts',
      text: `${hangoutRows[0].name} is live now.`,
      time: hangoutRows[0].started_label,
      href: `/hangouts/${encodeURIComponent(hangoutRows[0].id)}`
    })
  }
  if (eventRows[0]) {
    out.push({
      id: `c-event-${eventRows[0].id}`,
      app: 'Events',
      text: `Upcoming: ${eventRows[0].title}`,
      time: new Date(eventRows[0].start_iso).toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric'
        }
      ),
      href: `/events/${encodeURIComponent(eventRows[0].id)}`
    })
  }
  if (wikiRows[0]) {
    out.push({
      id: `c-wiki-${wikiRows[0].id}`,
      app: 'Wiki',
      text: `${wikiRows[0].title} needs review.`,
      time: wikiRows[0].updated_at,
      href: `/wiki/page/${encodeURIComponent(wikiRows[0].id)}`
    })
  }
  return out
}

export async function listHomeMembers(): Promise<MemberMini[]> {
  const [rows, err] = await sql<{
    id: string
    name: string
    handle: string
    role: string
    bio: string
    avatar: string
    illus: number
  }>`SELECT id, name, handle, role, bio, avatar, illustrated AS illus FROM users LIMIT 6`
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    handle: r.handle,
    role: r.role,
    note: r.bio,
    avatar: r.avatar,
    illus: r.illus === 1
  }))
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) return

  const [rows] = await sql<{ item_id: string }>`
    SELECT item_id FROM homepage_saved WHERE item_id = ${itemId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM homepage_saved WHERE item_id = ${itemId}`
    return
  }
  await sql`INSERT INTO homepage_saved (item_id) VALUES (${itemId})`
}

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) return

  await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${itemId})`
}

export async function clearHomeCatchup({
  data
}: ActionContext): Promise<void> {
  const raw = str(data.itemIds)
  if (!raw) return

  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50)
  for (const id of ids) {
    await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${id})`
  }
}
