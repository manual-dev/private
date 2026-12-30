import { asRoot, rawId, recordId, surql, surqlBatch, surqlOne } from '#database'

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

export async function listHomeDoneIds(): Promise<Set<string>> {
  const [rows, err] = await asRoot(() =>
    surql<{ out: unknown }>`
      SELECT out FROM subscribes WHERE record::tb(out) = 'homepage_catchup'
    `
  )
  if (err) {
    throw err
  }
  return new Set(rows.map((r) => rawId(r.out)))
}

export async function getSpaceTiles(): Promise<SpaceTile[]> {
  const [results, err] = await surqlBatch`
    SELECT count() AS cnt FROM forum_thread GROUP ALL;
    SELECT count() AS cnt FROM chat_channel WHERE unread > 0 OR live_huddle_count > 0 GROUP ALL;
    SELECT count() AS cnt FROM blog_post GROUP ALL;
    SELECT start_iso FROM event ORDER BY start_iso ASC LIMIT 1;
    SELECT count() AS cnt FROM hangout_room WHERE status = 'live' GROUP ALL;
    SELECT status FROM wiki_page;
    SELECT count() AS cnt FROM marketplace_listing WHERE mode != 'iso' GROUP ALL;
  `
  if (err) {
    throw err
  }
  const forumCount = (results[0] ?? []) as Array<{ cnt?: number }>
  const chatCount = (results[1] ?? []) as Array<{ cnt?: number }>
  const blogCount = (results[2] ?? []) as Array<{ cnt?: number }>
  const eventsNext = (results[3] ?? []) as Array<{ start_iso?: string }>
  const hangoutsLive = (results[4] ?? []) as Array<{ cnt?: number }>
  const wikiPages = (results[5] ?? []) as Array<{ status?: string }>
  const marketCount = (results[6] ?? []) as Array<{ cnt?: number }>

  const forumTotal = Number(forumCount[0]?.cnt ?? 0)
  const chatActive = Number(chatCount[0]?.cnt ?? 0)
  const blogTotal = Number(blogCount[0]?.cnt ?? 0)
  const liveRooms = Number(hangoutsLive[0]?.cnt ?? 0)
  const wikiTotal = wikiPages.length
  const wikiStale = wikiPages.filter((w) => w.status === 'stale').length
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
  const [results, err] = await asRoot(() => surqlBatch`
    SELECT id, name, title, desc, thumb, viewers, viewers_json, quiet_count
    FROM hangout_room
    WHERE status = 'live'
    LIMIT 1;
    LET $ev = SELECT id, title, desc, description, image, start_iso
    FROM event
    ORDER BY start_iso ASC
    LIMIT 1;
    $ev;
    SELECT status FROM attends WHERE out = $ev[0].id LIMIT 1;
  `)
  if (err) {
    throw err
  }

  const roomRows = (results[0] ?? []) as Array<Record<string, unknown>>
  const eventRows = (results[2] ?? []) as Array<Record<string, unknown>>
  const rsvpRows = (results[3] ?? []) as Array<{ status?: string }>

  const r = roomRows[0]
  const room = r
    ? {
        id: rawId(r.id),
        name: String(r.name ?? r.title ?? ''),
        desc: String(r.desc ?? ''),
        thumb: String(r.thumb ?? ''),
        viewerCount:
          (Array.isArray(r.viewers)
            ? r.viewers.length
            : parseJsonArray(String(r.viewers_json ?? '[]')).length) +
          Number(r.quiet_count ?? 0)
      }
    : null

  const e = eventRows[0]
  const going = e ? rsvpRows[0]?.status === 'going' : false

  const event = e
    ? {
        id: rawId(e.id),
        title: String(e.title ?? ''),
        desc: String(e.desc ?? e.description ?? ''),
        image: String(e.image ?? ''),
        startIso: String(e.start_iso ?? ''),
        going
      }
    : null

  return { room, event }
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

export async function listCatchupItems(): Promise<CatchupItem[]> {
  const [[forumRows], [hangoutRows], [eventRows], [wikiRows]] =
    await Promise.all([
      surql<{ id: unknown; title: string; time_label?: string }>`
        SELECT id, title, time_label FROM forum_thread ORDER BY created_at DESC LIMIT 1
      `,
      surql<{ id: unknown; name?: string; title?: string; started_label?: string }>`
        SELECT id, name, title, started_label FROM hangout_room WHERE status = 'live' LIMIT 1
      `,
      surql<{ id: unknown; title: string; start_iso?: string }>`
        SELECT id, title, start_iso FROM event ORDER BY start_iso ASC LIMIT 1
      `,
      surql<{ id: unknown; title: string; updated_at?: string }>`
        SELECT id, title, updated_at FROM wiki_page WHERE status = 'stale' ORDER BY updated_at ASC LIMIT 1
      `
    ])

  const out: CatchupItem[] = []
  if (forumRows[0]) {
    const id = rawId(forumRows[0].id)
    out.push({
      id: `c-forum-${id}`,
      app: 'Forum',
      text: forumRows[0].title,
      time: forumRows[0].time_label ?? '',
      href: `/forum/${encodeURIComponent(id)}`
    })
  }
  if (hangoutRows[0]) {
    const id = rawId(hangoutRows[0].id)
    out.push({
      id: `c-hangout-${id}`,
      app: 'Hangouts',
      text: `${hangoutRows[0].name ?? hangoutRows[0].title ?? ''} is live now.`,
      time: hangoutRows[0].started_label ?? '',
      href: `/hangouts/${encodeURIComponent(id)}`
    })
  }
  if (eventRows[0]) {
    const id = rawId(eventRows[0].id)
    out.push({
      id: `c-event-${id}`,
      app: 'Events',
      text: `Upcoming: ${eventRows[0].title}`,
      time: eventRows[0].start_iso
        ? new Date(eventRows[0].start_iso).toLocaleDateString(
            'en-US',
            {
              month: 'short',
              day: 'numeric'
            }
          )
        : '',
      href: `/events/${encodeURIComponent(id)}`
    })
  }
  if (wikiRows[0]) {
    const id = rawId(wikiRows[0].id)
    out.push({
      id: `c-wiki-${id}`,
      app: 'Wiki',
      text: `${wikiRows[0].title} needs review.`,
      time: String(wikiRows[0].updated_at ?? ''),
      href: `/wiki/page/${encodeURIComponent(id)}`
    })
  }
  return out
}

export async function listHomeMembers(): Promise<MemberMini[]> {
  const [rows, err] = await surql<Record<string, unknown>>`
    SELECT id, name, handle, role, bio, avatar, illustrated FROM user LIMIT 6
  `
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: rawId(r.id),
    name: String(r.name ?? ''),
    handle: String(r.handle ?? ''),
    role: String(r.role ?? ''),
    note: String(r.bio ?? ''),
    avatar: String(r.avatar ?? ''),
    illus: r.illustrated === true || Number(r.illustrated) === 1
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

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) return

  const meRec = recordId('user', 'devon')
  const itemRec = recordId('homepage_catchup', itemId)
  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: unknown }>`
      SELECT id FROM subscribes WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
    `
    if (!existing) {
      await surql`RELATE ${meRec}->subscribes->${itemRec}`
    }
  })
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
  const meRec = recordId('user', 'devon')
  await asRoot(async () => {
    for (const id of ids) {
      const itemRec = recordId('homepage_catchup', id)
      const [existing] = await surqlOne<{ id: unknown }>`
        SELECT id FROM subscribes WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
      `
      if (!existing) {
        await surql`RELATE ${meRec}->subscribes->${itemRec}`
      }
    }
  })
}
