import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../lib/auth.ts'
import { formatRelativeTime, formatShortDate } from '../../lib/format.ts'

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

const PULSE_TABLES: Record<string, string> = {
  'p-forum-': 'forum_thread',
  'p-blog-': 'blog_post',
  'p-social-': 'social_post',
  'p-wiki-': 'wiki_page',
  'p-market-': 'marketplace_listing',
  'p-event-': 'event'
}

const TABLE_TO_PULSE_PREFIX: Record<string, string> = {
  forum_thread: 'p-forum-',
  blog_post: 'p-blog-',
  social_post: 'p-social-',
  wiki_page: 'p-wiki-',
  marketplace_listing: 'p-market-',
  event: 'p-event-'
}

const CATCHUP_TABLES: Record<string, string> = {
  'c-forum-': 'forum_thread',
  'c-hangout-': 'hangout_room',
  'c-event-': 'event',
  'c-wiki-': 'wiki_page'
}

const TABLE_TO_CATCHUP_PREFIX: Record<string, string> = {
  forum_thread: 'c-forum-',
  hangout_room: 'c-hangout-',
  event: 'c-event-',
  wiki_page: 'c-wiki-'
}

function parsePrefixedTarget(
  rawId: string,
  map: Record<string, string>
): RecordId | null {
  for (const [prefix, table] of Object.entries(map)) {
    if (rawId.startsWith(prefix)) {
      const key = idStr(rawId.slice(prefix.length))
      return key ? new RecordId(table, key) : null
    }
  }
  return null
}

function isoDate(value: string | Date | undefined): string {
  if (!value) return ''
  const d = value instanceof Date ? value : new Date(String(value))
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : ''
}

function isoFull(value: string | Date | undefined): string {
  if (!value) return ''
  const d = value instanceof Date ? value : new Date(String(value))
  return Number.isFinite(d.getTime()) ? d.toISOString() : ''
}

export async function listHomeSavedIds(): Promise<Set<string>> {
  const user = await getCurrentUser()
  if (!user) return new Set()

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId }>]>(surql`
      SELECT out FROM bookmarked WHERE in = ${new RecordId('user', user.id)}
    `)
    .collect()

  const out = new Set<string>()
  for (const row of rows ?? []) {
    if (!row.out) continue
    const tb =
      row.out instanceof RecordId
        ? row.out.table.toString()
        : String(row.out).split(':')[0] ?? ''
    const prefix = TABLE_TO_PULSE_PREFIX[tb]
    if (prefix) out.add(`${prefix}${idStr(row.out)}`)
  }
  return out
}

export async function listHomeDoneIds(): Promise<Set<string>> {
  const user = await getCurrentUser()
  if (!user) return new Set()

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ out: RecordId }>]>(surql`
      SELECT out FROM subscribes WHERE in = ${new RecordId('user', user.id)}
    `)
    .collect()

  const out = new Set<string>()
  for (const row of rows ?? []) {
    if (!row.out) continue
    const tb =
      row.out instanceof RecordId
        ? row.out.table.toString()
        : String(row.out).split(':')[0] ?? ''
    const prefix = TABLE_TO_CATCHUP_PREFIX[tb]
    if (prefix) out.add(`${prefix}${idStr(row.out)}`)
  }
  return out
}

export async function getSpaceTiles(): Promise<SpaceTile[]> {
  const db = await getSession()
  const [
    forumCount,
    chatCount,
    blogCount,
    eventsNext,
    hangoutsLive,
    wikiPages,
    marketCount
  ] = await db
    .query<
      [
        Array<{ cnt?: number }>,
        Array<{ cnt?: number }>,
        Array<{ cnt?: number }>,
        Array<{ starts_at?: string | Date }>,
        Array<{ cnt?: number }>,
        Array<{ status?: string }>,
        Array<{ cnt?: number }>
      ]
    >(surql`
      SELECT count() AS cnt FROM forum_thread GROUP ALL;
      SELECT count() AS cnt FROM chat_channel WHERE live_huddle_count > 0 GROUP ALL;
      SELECT count() AS cnt FROM blog_post GROUP ALL;
      SELECT starts_at FROM event ORDER BY starts_at ASC LIMIT 1;
      SELECT count() AS cnt FROM hangout_room WHERE status = 'live' GROUP ALL;
      SELECT status FROM wiki_page;
      SELECT count() AS cnt FROM marketplace_listing WHERE mode != 'iso' GROUP ALL;
    `)
    .collect()

  const forumTotal = Number(forumCount?.[0]?.cnt ?? 0)
  const chatActive = Number(chatCount?.[0]?.cnt ?? 0)
  const blogTotal = Number(blogCount?.[0]?.cnt ?? 0)
  const liveRooms = Number(hangoutsLive?.[0]?.cnt ?? 0)
  const wikiTotal = (wikiPages ?? []).length
  const wikiStale = (wikiPages ?? []).filter((w) => w.status === 'stale').length
  const marketTotal = Number(marketCount?.[0]?.cnt ?? 0)
  const nextEventDate = eventsNext?.[0]?.starts_at
    ? new Date(String(eventsNext[0].starts_at)).toLocaleDateString('en-US', {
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
  const user = await getCurrentUser()
  const meRec = new RecordId('user', user?.id ?? '__guest__')
  const db = await getSession()

  const [roomRows, eventRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name?: string
          description?: string
          thumb?: string
          viewers?: string[]
          quiet_count?: number
        }>,
        Array<{
          id: RecordId
          title?: string
          description?: string
          image?: string
          starts_at?: string | Date
        }>
      ]
    >(surql`
      SELECT id, name, description, thumb, viewers, quiet_count
      FROM hangout_room
      WHERE status = 'live'
      LIMIT 1;
      SELECT id, title, description, image, starts_at
      FROM event
      ORDER BY starts_at ASC
      LIMIT 1;
    `)
    .collect()

  const r = roomRows?.[0]
  const room = r
    ? {
        id: idStr(r.id),
        name: r.name ?? '',
        desc: r.description ?? '',
        thumb: r.thumb ?? '',
        viewerCount:
          (Array.isArray(r.viewers) ? r.viewers.length : 0) +
          Number(r.quiet_count ?? 0)
      }
    : null

  const e = eventRows?.[0]
  let going = false
  if (e && user) {
    const [rsvpRows] = await db
      .query<[Array<{ status?: string }>]>(surql`
        SELECT status FROM attends WHERE in = ${meRec} AND out = ${e.id} LIMIT 1
      `)
      .collect()
    going = rsvpRows?.[0]?.status === 'going'
  }

  const event = e
    ? {
        id: idStr(e.id),
        title: e.title ?? '',
        desc: e.description ?? '',
        image: e.image ?? '',
        startIso: isoFull(e.starts_at),
        going
      }
    : null

  return { room, event }
}

export async function listPulseItems(): Promise<PulseItem[]> {
  const db = await getSession()
  const [forumRows, blogRows, socialRows, wikiRows, marketRows, eventRows] =
    await db
      .query<
        [
          Array<Record<string, unknown>>,
          Array<Record<string, unknown>>,
          Array<Record<string, unknown>>,
          Array<Record<string, unknown>>,
          Array<Record<string, unknown>>,
          Array<Record<string, unknown>>
        ]
      >(surql`
        SELECT id, title, preview, created_at, kind,
               author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
        FROM forum_thread ORDER BY created_at DESC LIMIT 2;
        SELECT id, slug, title, excerpt, published_at, read_min, category, image,
               author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
        FROM blog_post ORDER BY published_at DESC LIMIT 2;
        SELECT id, body, created_at,
               author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
        FROM social_post ORDER BY created_at DESC LIMIT 1;
        SELECT id, title, folder, status, updated_at,
               author.name AS author_name, author.avatar AS avatar, author.illustrated AS illustrated
        FROM wiki_page ORDER BY updated_at DESC LIMIT 1;
        SELECT id, title, flaws, mode, price_usd, images,
               seller.name AS seller_name, seller.avatar AS avatar, seller.illustrated AS illustrated
        FROM marketplace_listing WHERE mode != 'iso' ORDER BY posted_at DESC LIMIT 1;
        SELECT id, title, description, format, price, image, starts_at,
               host.name AS host_name, host.avatar AS avatar, host.illustrated AS illustrated
        FROM event ORDER BY starts_at ASC LIMIT 1;
      `)
      .collect()

  const items: PulseItem[] = []

  if (forumRows?.[0]) {
    const f = forumRows[0]
    const id = idStr(f.id)
    items.push({
      id: `p-forum-${id}`,
      app: 'Forum',
      appHref: '/forum',
      group: 'talk',
      title: String(f.title ?? ''),
      excerpt: String(f.preview ?? ''),
      author: String(f.author_name ?? ''),
      avatar: String(f.avatar ?? ''),
      illus: Boolean(f.illustrated),
      time: formatRelativeTime(f.created_at as string | Date | undefined),
      href: `/forum/${encodeURIComponent(id)}`,
      meta: `Forum · ${String(f.kind ?? '')}`
    })
  }

  if (blogRows?.[0]) {
    const b = blogRows[0]
    const id = idStr(b.id)
    items.push({
      id: `p-blog-${id}`,
      app: 'Blog',
      appHref: '/blog',
      group: 'read',
      title: String(b.title ?? ''),
      excerpt: String(b.excerpt ?? ''),
      author: String(b.author_name ?? ''),
      avatar: String(b.avatar ?? ''),
      illus: Boolean(b.illustrated),
      time: formatShortDate(b.published_at as string | Date | undefined),
      href: `/blog/${encodeURIComponent(String(b.slug ?? id))}`,
      meta: `${Number(b.read_min ?? 3)} min read · ${String(b.category ?? '')}`,
      image: b.image ? String(b.image) : undefined
    })
  }

  if (socialRows?.[0]) {
    const s = socialRows[0]
    const id = idStr(s.id)
    items.push({
      id: `p-social-${id}`,
      app: 'Social',
      appHref: '/social',
      group: 'talk',
      title: `Short note from ${String(s.author_name ?? 'member')}`,
      excerpt: String(s.body ?? ''),
      author: String(s.author_name ?? ''),
      avatar: String(s.avatar ?? ''),
      illus: Boolean(s.illustrated),
      time: formatRelativeTime(s.created_at as string | Date | undefined),
      href: `/social/post/${encodeURIComponent(id)}`,
      meta: 'Stream'
    })
  }

  if (wikiRows?.[0]) {
    const w = wikiRows[0]
    const id = idStr(w.id)
    const folder = String(w.folder ?? 'Start Here')
    const updatedAt = isoDate(w.updated_at as string | Date | undefined)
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
      illus: Boolean(w.illustrated),
      time: updatedAt,
      href: `/wiki/page/${encodeURIComponent(id)}`,
      meta: `Handbook · ${folder}`,
      statusTag:
        w.status === 'stale'
          ? { label: 'Needs review', tone: 'warn' }
          : { label: 'Verified', tone: 'done' }
    })
  }

  if (marketRows?.[0]) {
    const m = marketRows[0]
    const id = idStr(m.id)
    const imgs = Array.isArray(m.images) ? m.images : []
    items.push({
      id: `p-market-${id}`,
      app: 'Marketplace',
      appHref: '/marketplace',
      group: 'editions',
      title: String(m.title ?? ''),
      excerpt: String(m.flaws ?? ''),
      author: String(m.seller_name ?? ''),
      avatar: String(m.avatar ?? ''),
      illus: Boolean(m.illustrated),
      time: String(m.mode ?? 'sale'),
      href: `/marketplace/item/${encodeURIComponent(id)}`,
      meta: m.mode === 'free' ? 'Free' : `$${Number(m.price_usd ?? 0)}`,
      image: typeof imgs[0] === 'string' ? imgs[0] : undefined,
      statusTag:
        m.mode === 'digital'
          ? { label: 'DRM-Free', tone: 'done' }
          : undefined
    })
  }

  if (eventRows?.[0]) {
    const e = eventRows[0]
    const id = idStr(e.id)
    items.push({
      id: `p-event-${id}`,
      app: 'Events',
      appHref: '/events',
      group: 'gather',
      title: String(e.title ?? ''),
      excerpt: String(e.description ?? ''),
      author: String(e.host_name ?? ''),
      avatar: String(e.avatar ?? ''),
      illus: Boolean(e.illustrated),
      time: e.starts_at
        ? new Date(String(e.starts_at)).toLocaleDateString('en-US', {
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
  const db = await getSession()
  const [forumRows, hangoutRows, eventRows, wikiRows] = await db
    .query<
      [
        Array<{ id: RecordId; title: string; created_at?: string | Date }>,
        Array<{ id: RecordId; name?: string; started_at?: string | Date }>,
        Array<{ id: RecordId; title: string; starts_at?: string | Date }>,
        Array<{ id: RecordId; title: string; updated_at?: string | Date }>
      ]
    >(surql`
      SELECT id, title, created_at FROM forum_thread ORDER BY created_at DESC LIMIT 1;
      SELECT id, name, started_at FROM hangout_room WHERE status = 'live' LIMIT 1;
      SELECT id, title, starts_at FROM event ORDER BY starts_at ASC LIMIT 1;
      SELECT id, title, updated_at FROM wiki_page WHERE status = 'stale' ORDER BY updated_at ASC LIMIT 1;
    `)
    .collect()

  const out: CatchupItem[] = []
  if (forumRows?.[0]) {
    const id = idStr(forumRows[0].id)
    out.push({
      id: `c-forum-${id}`,
      app: 'Forum',
      text: forumRows[0].title,
      time: formatRelativeTime(forumRows[0].created_at),
      href: `/forum/${encodeURIComponent(id)}`
    })
  }
  if (hangoutRows?.[0]) {
    const id = idStr(hangoutRows[0].id)
    out.push({
      id: `c-hangout-${id}`,
      app: 'Hangouts',
      text: `${hangoutRows[0].name ?? ''} is live now.`,
      time: formatRelativeTime(hangoutRows[0].started_at),
      href: `/hangouts/${encodeURIComponent(id)}`
    })
  }
  if (eventRows?.[0]) {
    const id = idStr(eventRows[0].id)
    out.push({
      id: `c-event-${id}`,
      app: 'Events',
      text: `Upcoming: ${eventRows[0].title}`,
      time: eventRows[0].starts_at
        ? new Date(String(eventRows[0].starts_at)).toLocaleDateString(
            'en-US',
            { month: 'short', day: 'numeric' }
          )
        : '',
      href: `/events/${encodeURIComponent(id)}`
    })
  }
  if (wikiRows?.[0]) {
    const id = idStr(wikiRows[0].id)
    out.push({
      id: `c-wiki-${id}`,
      app: 'Wiki',
      text: `${wikiRows[0].title} needs review.`,
      time: isoDate(wikiRows[0].updated_at),
      href: `/wiki/page/${encodeURIComponent(id)}`
    })
  }
  return out
}

export async function listHomeMembers(): Promise<MemberMini[]> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name?: string
          handle?: string
          role?: string
          bio?: string
          avatar?: string
          illustrated?: boolean
        }>
      ]
    >(surql`
      SELECT id, name, handle, role, bio, avatar, illustrated FROM user LIMIT 6
    `)
    .collect()

  return (rows ?? []).map((r) => ({
    id: idStr(r.id),
    name: r.name ?? '',
    handle: r.handle ?? '',
    role: r.role ?? '',
    note: r.bio ?? '',
    avatar: r.avatar ?? '',
    illus: Boolean(r.illustrated)
  }))
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const itemRec = parsePrefixedTarget(str(data.itemId).slice(0, 120), PULSE_TABLES)
  if (!itemRec) return

  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${itemRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${meRec}->bookmarked->${itemRec}`)
      .collect()
  }
}

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const itemRec = parsePrefixedTarget(
    str(data.itemId).slice(0, 120),
    CATCHUP_TABLES
  )
  if (!itemRec) return

  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM subscribes WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
    `)
    .collect()
  if (!existing?.[0]) {
    await db
      .query(surql`RELATE ${meRec}->subscribes->${itemRec}`)
      .collect()
  }
}

export async function clearHomeCatchup({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const raw = str(data.itemIds)
  if (!raw) return

  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50)
  const db = await getSession()
  const meRec = new RecordId('user', user.id)
  for (const id of ids) {
    const itemRec = parsePrefixedTarget(id, CATCHUP_TABLES)
    if (!itemRec) continue
    const [existing] = await db
      .query<[Array<{ id: RecordId }>]>(surql`
        SELECT id FROM subscribes WHERE in = ${meRec} AND out = ${itemRec} LIMIT 1
      `)
      .collect()
    if (!existing?.[0]) {
      await db
        .query(surql`RELATE ${meRec}->subscribes->${itemRec}`)
        .collect()
    }
  }
}
