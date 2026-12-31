import { RecordId, and, count, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../lib/auth.ts'
import {
  formatRelativeTime,
  formatShortDate,
  toMs
} from '../../lib/format.ts'

import type { UserSummary } from '#db'
import type { ActionContext } from '../../../framework/jsx.ts'
import type { DateLike } from '../../lib/format.ts'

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

export interface MemberMini
  extends Pick<UserSummary, 'id' | 'name' | 'handle' | 'role' | 'avatar'> {
  note: string
  illus?: boolean
}

export interface SavedPulseItem {
  id: string
  app: string
  title: string
  href: string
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

function isoDate(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString().slice(0, 10) : ''
}

function isoFull(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString() : ''
}

function monthDay(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0
    ? new Date(ms).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    : ''
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function listHomeSavedIds(): Promise<Set<string>> {
  const user = await getCurrentUser()
  if (!user) return new Set()

  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const rows = await db
    .select('bookmarked')
    .where((b) => b.in.eq(meRec as never))
    .return((b) => ({ out: b.out }))

  const out = new Set<string>()
  for (const row of rows) {
    if (!row.out) continue
    const tb =
      row.out instanceof RecordId
        ? String(row.out.table)
        : String(row.out).split(':')[0] ?? ''
    const prefix = TABLE_TO_PULSE_PREFIX[tb]
    if (prefix) out.add(`${prefix}${idStr(row.out)}`)
  }
  return out
}

export async function listHomeDoneIds(): Promise<Set<string>> {
  const user = await getCurrentUser()
  if (!user) return new Set()

  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const rows = await db
    .select('subscribes')
    .where((s) => s.in.eq(meRec as never))
    .return((s) => ({ out: s.out }))

  const out = new Set<string>()
  for (const row of rows) {
    if (!row.out) continue
    const tb =
      row.out instanceof RecordId
        ? String(row.out.table)
        : String(row.out).split(':')[0] ?? ''
    const prefix = TABLE_TO_CATCHUP_PREFIX[tb]
    if (prefix) out.add(`${prefix}${idStr(row.out)}`)
  }
  return out
}

export async function getSpaceTiles(): Promise<SpaceTile[]> {
  const db = await getOrm()
  const [
    forumCount,
    chatCount,
    blogCount,
    eventsNext,
    hangoutsLive,
    wikiPages,
    marketCount
  ] = await db.batch(
    db.select('forum_thread').groupAll().return((t) => ({ cnt: count(t.id) })),
    db
      .select('chat_channel')
      .where((c) => c.live_huddle_count.gt(0))
      .groupAll()
      .return((c) => ({ cnt: count(c.id) })),
    db.select('blog_post').groupAll().return((p) => ({ cnt: count(p.id) })),
    db
      .select('event')
      .orderBy((e) => e.starts_at, 'ASC')
      .limit(1)
      .return((e) => ({ starts_at: e.starts_at })),
    db
      .select('hangout_room')
      .where((h) => h.status.eq('live'))
      .groupAll()
      .return((h) => ({ cnt: count(h.id) })),
    db.select('wiki_page').return((w) => ({ status: w.status })),
    db
      .select('marketplace_listing')
      .where((m) => m.mode.ne('iso'))
      .groupAll()
      .return((m) => ({ cnt: count(m.id) }))
  )

  const forumTotal = Number(forumCount[0]?.cnt ?? 0)
  const chatActive = Number(chatCount[0]?.cnt ?? 0)
  const blogTotal = Number(blogCount[0]?.cnt ?? 0)
  const liveRooms = Number(hangoutsLive[0]?.cnt ?? 0)
  const wikiTotal = wikiPages.length
  const wikiStale = wikiPages.filter((w) => w.status === 'stale').length
  const marketTotal = Number(marketCount[0]?.cnt ?? 0)
  const nextEventDate = monthDay(eventsNext[0]?.starts_at) || 'Upcoming'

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
  const [user, db] = await Promise.all([getCurrentUser(), getOrm()])

  const [roomRows, eventRows] = await db.batch(
    db
      .select('hangout_room')
      .where((r) => r.status.eq('live'))
      .limit(1)
      .return((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        thumb: r.thumb,
        quiet_count: r.quiet_count
      })),
    db
      .select('event')
      .orderBy((e) => e.starts_at, 'ASC')
      .limit(1)
      .return((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        image: e.image,
        starts_at: e.starts_at
      }))
  )

  const r = roomRows[0]
  const e = eventRows[0]
  const meRec = user ? new RecordId('user', idStr(user.id)) : null

  const [joinedRows, rsvpRows] = await db.batch(
    r
      ? db
          .select('joined_room')
          .where((j) => j.out.eq(r.id as never))
          .groupAll()
          .return((j) => ({ cnt: count(j.id) }))
      : db.select('joined_room').limit(0).return((j) => ({ cnt: count(j.id) })),
    e && meRec
      ? db
          .select('attends')
          .where((a) => and(a.in.eq(meRec as never), a.out.eq(e.id as never)))
          .limit(1)
          .return((a) => ({ status: a.status }))
      : db.select('attends').limit(0).return((a) => ({ status: a.status }))
  )

  return {
    room: r
      ? {
          id: idStr(r.id),
          name: r.name ?? '',
          desc: r.description ?? '',
          thumb: r.thumb ?? '',
          viewerCount:
            Number(joinedRows[0]?.cnt ?? 0) + Number(r.quiet_count ?? 0)
        }
      : null,
    event: e
      ? {
          id: idStr(e.id),
          title: e.title ?? '',
          desc: e.description ?? '',
          image: e.image ?? '',
          startIso: isoFull(e.starts_at),
          going: rsvpRows[0]?.status === 'going'
        }
      : null
  }
}

export async function listPulseItems(): Promise<PulseItem[]> {
  const db = await getOrm()
  const [forumRows, blogRows, socialRows, wikiRows, marketRows, eventRows] =
    await db.batch(
      db
        .select('forum_thread')
        .orderBy((f) => f.created_at, 'DESC')
        .limit(1)
        .return((f) => ({
          id: f.id,
          title: f.title,
          preview: f.preview,
          created_at: f.created_at,
          kind: f.kind,
          author: f.author
        })),
      db
        .select('blog_post')
        .orderBy((b) => b.published_at, 'DESC')
        .limit(1)
        .return((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          excerpt: b.excerpt,
          published_at: b.published_at,
          read_min: b.read_min,
          category: b.category,
          image: b.image,
          author: b.author
        })),
      db
        .select('social_post')
        .orderBy((s) => s.created_at, 'DESC')
        .limit(1)
        .return((s) => ({
          id: s.id,
          body: s.body,
          created_at: s.created_at,
          author: s.author
        })),
      db
        .select('wiki_page')
        .orderBy((w) => w.updated_at, 'DESC')
        .limit(1)
        .return((w) => ({
          id: w.id,
          title: w.title,
          folder: w.folder,
          status: w.status,
          updated_at: w.updated_at,
          author: w.author
        })),
      db
        .select('marketplace_listing')
        .where((m) => m.mode.ne('iso'))
        .orderBy((m) => m.posted_at, 'DESC')
        .limit(1)
        .return((m) => ({
          id: m.id,
          title: m.title,
          flaws: m.flaws,
          mode: m.mode,
          price_usd: m.price_usd,
          images: m.images,
          seller: m.seller
        })),
      db
        .select('event')
        .orderBy((e) => e.starts_at, 'ASC')
        .limit(1)
        .return((e) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          format: e.format,
          price: e.price,
          image: e.image,
          starts_at: e.starts_at,
          host: e.host
        }))
    )

  const userRecs = new Map<string, RecordId<'user'>>()
  const collectUser = (ref?: RecordId<'user'>) => {
    if (ref) userRecs.set(idStr(ref), ref)
  }
  collectUser(forumRows[0]?.author)
  collectUser(blogRows[0]?.author)
  collectUser(socialRows[0]?.author)
  collectUser(wikiRows[0]?.author)
  collectUser(marketRows[0]?.seller)
  collectUser(eventRows[0]?.host)

  const userRows =
    userRecs.size > 0
      ? await db
          .select('user')
          .where((u) => u.id.inside([...userRecs.values()]))
          .return((u) => ({
            id: u.id,
            name: u.name,
            avatar: u.avatar,
            illustrated: u.illustrated
          }))
      : []
  const userById = new Map(userRows.map((u) => [idStr(u.id), u]))

  const items: PulseItem[] = []

  if (forumRows[0]) {
    const f = forumRows[0]
    const id = idStr(f.id)
    const author = userById.get(idStr(f.author))
    items.push({
      id: `p-forum-${id}`,
      app: 'Forum',
      appHref: '/forum',
      group: 'talk',
      title: f.title,
      excerpt: f.preview ?? '',
      author: author?.name ?? '',
      avatar: author?.avatar ?? '',
      illus: Boolean(author?.illustrated),
      time: formatRelativeTime(f.created_at),
      href: `/forum/${encodeURIComponent(id)}`,
      meta: `Forum · ${f.kind ?? ''}`
    })
  }

  if (blogRows[0]) {
    const b = blogRows[0]
    const id = idStr(b.id)
    const author = userById.get(idStr(b.author))
    items.push({
      id: `p-blog-${id}`,
      app: 'Blog',
      appHref: '/blog',
      group: 'read',
      title: b.title,
      excerpt: b.excerpt ?? '',
      author: author?.name ?? '',
      avatar: author?.avatar ?? '',
      illus: Boolean(author?.illustrated),
      time: formatShortDate(b.published_at),
      href: `/blog/${encodeURIComponent(b.slug || id)}`,
      meta: `${Number(b.read_min ?? 3)} min read · ${b.category ?? ''}`,
      image: b.image || undefined
    })
  }

  if (socialRows[0]) {
    const s = socialRows[0]
    const id = idStr(s.id)
    const author = userById.get(idStr(s.author))
    items.push({
      id: `p-social-${id}`,
      app: 'Social',
      appHref: '/social',
      group: 'talk',
      title: `Short note from ${author?.name ?? 'member'}`,
      excerpt: s.body ?? '',
      author: author?.name ?? '',
      avatar: author?.avatar ?? '',
      illus: Boolean(author?.illustrated),
      time: formatRelativeTime(s.created_at),
      href: `/social/post/${encodeURIComponent(id)}`,
      meta: 'Stream'
    })
  }

  if (wikiRows[0]) {
    const w = wikiRows[0]
    const id = idStr(w.id)
    const folder = w.folder ?? 'Start Here'
    const updatedAt = isoDate(w.updated_at)
    const author = userById.get(idStr(w.author))
    items.push({
      id: `p-wiki-${id}`,
      app: 'Wiki',
      appHref: '/wiki',
      group: 'read',
      title: w.title,
      excerpt:
        w.status === 'stale'
          ? `Flagged for review in ${folder}. Last updated ${updatedAt}.`
          : `Updated ${updatedAt} in ${folder}.`,
      author: author?.name ?? '',
      avatar: author?.avatar ?? '',
      illus: Boolean(author?.illustrated),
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
    const id = idStr(m.id)
    const imgs = Array.isArray(m.images) ? m.images : []
    const seller = userById.get(idStr(m.seller))
    items.push({
      id: `p-market-${id}`,
      app: 'Marketplace',
      appHref: '/marketplace',
      group: 'editions',
      title: m.title,
      excerpt: m.flaws ?? '',
      author: seller?.name ?? '',
      avatar: seller?.avatar ?? '',
      illus: Boolean(seller?.illustrated),
      time: m.mode ?? 'sale',
      href: `/marketplace/item/${encodeURIComponent(id)}`,
      meta: m.mode === 'free' ? 'Free' : `$${Number(m.price_usd ?? 0)}`,
      image: typeof imgs[0] === 'string' ? imgs[0] : undefined,
      statusTag:
        m.mode === 'digital'
          ? { label: 'DRM-Free', tone: 'done' }
          : undefined
    })
  }

  if (eventRows[0]) {
    const e = eventRows[0]
    const id = idStr(e.id)
    const host = userById.get(idStr(e.host))
    items.push({
      id: `p-event-${id}`,
      app: 'Events',
      appHref: '/events',
      group: 'gather',
      title: e.title,
      excerpt: e.description ?? '',
      author: host?.name ?? '',
      avatar: host?.avatar ?? '',
      illus: Boolean(host?.illustrated),
      time: monthDay(e.starts_at),
      href: `/events/${encodeURIComponent(id)}`,
      meta: `${e.format ?? 'virtual'} · ${e.price ?? 'Free'}`,
      image: e.image || undefined,
      audioTrack: 1
    })
  }

  return items
}

export async function listSavedPulseItems(): Promise<SavedPulseItem[]> {
  const items = await listPulseItems()
  return items.map(({ id, app, title, href }) => ({ id, app, title, href }))
}

export async function listCatchupItems(): Promise<CatchupItem[]> {
  const db = await getOrm()
  const [forumRows, hangoutRows, eventRows, wikiRows] = await db.batch(
    db
      .select('forum_thread')
      .orderBy((f) => f.created_at, 'DESC')
      .limit(1)
      .return((f) => ({ id: f.id, title: f.title, created_at: f.created_at })),
    db
      .select('hangout_room')
      .where((h) => h.status.eq('live'))
      .limit(1)
      .return((h) => ({ id: h.id, name: h.name, started_at: h.started_at })),
    db
      .select('event')
      .orderBy((e) => e.starts_at, 'ASC')
      .limit(1)
      .return((e) => ({ id: e.id, title: e.title, starts_at: e.starts_at })),
    db
      .select('wiki_page')
      .where((w) => w.status.eq('stale'))
      .orderBy((w) => w.updated_at, 'ASC')
      .limit(1)
      .return((w) => ({ id: w.id, title: w.title, updated_at: w.updated_at }))
  )

  const out: CatchupItem[] = []
  if (forumRows[0]) {
    const id = idStr(forumRows[0].id)
    out.push({
      id: `c-forum-${id}`,
      app: 'Forum',
      text: forumRows[0].title,
      time: formatRelativeTime(forumRows[0].created_at),
      href: `/forum/${encodeURIComponent(id)}`
    })
  }
  if (hangoutRows[0]) {
    const id = idStr(hangoutRows[0].id)
    out.push({
      id: `c-hangout-${id}`,
      app: 'Hangouts',
      text: `${hangoutRows[0].name ?? ''} is live now.`,
      time: formatRelativeTime(hangoutRows[0].started_at),
      href: `/hangouts/${encodeURIComponent(id)}`
    })
  }
  if (eventRows[0]) {
    const id = idStr(eventRows[0].id)
    out.push({
      id: `c-event-${id}`,
      app: 'Events',
      text: `Upcoming: ${eventRows[0].title}`,
      time: monthDay(eventRows[0].starts_at),
      href: `/events/${encodeURIComponent(id)}`
    })
  }
  if (wikiRows[0]) {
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
  const db = await getOrm()
  const rows = await db
    .select('user')
    .limit(6)
    .return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      bio: u.bio,
      avatar: u.avatar,
      illustrated: u.illustrated
    }))

  return rows.map((r) => ({
    id: idStr(r.id),
    name: r.name,
    handle: r.handle,
    role: r.role,
    note: r.bio,
    avatar: r.avatar,
    illus: Boolean(r.illustrated)
  }))
}

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const itemRec = parsePrefixedTarget(
    str(data.itemId).slice(0, 120),
    PULSE_TABLES
  )
  if (!itemRec) return

  await toggleUserEdge('bookmarked', user.id, itemRec)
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

  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const existing = await db
    .select('subscribes')
    .where((s) => and(s.in.eq(meRec as never), s.out.eq(itemRec as never)))
    .limit(1)
    .return((s) => ({ id: s.id }))
  if (existing.length === 0) {
    await db.relate('subscribes', meRec, itemRec)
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
  const db = await getOrm()
  const meRec = new RecordId('user', idStr(user.id))
  const existingRows = await db
    .select('subscribes')
    .where((s) => s.in.eq(meRec as never))
    .return((s) => ({ out: s.out }))
  const existingKeys = new Set(existingRows.map((r) => String(r.out)))

  for (const id of ids) {
    const itemRec = parsePrefixedTarget(id, CATCHUP_TABLES)
    if (!itemRec || existingKeys.has(String(itemRec))) continue
    existingKeys.add(String(itemRec))
    await db.relate('subscribes', meRec, itemRec)
  }
}

export async function toggleEventRsvp({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const eventId = idStr(str(data.eventId))
  if (!eventId) return

  const db = await getOrm()
  const evRec = new RecordId('event', eventId)
  const meRec = new RecordId('user', idStr(user.id))

  const [evRows, existingRows] = await db.batch(
    db
      .select('event')
      .where((e) => e.id.eq(evRec))
      .limit(1)
      .return((e) => ({
        id: e.id,
        going_count: e.going_count,
        capacity: e.capacity
      })),
    db
      .select('attends')
      .where((a) => and(a.in.eq(meRec as never), a.out.eq(evRec as never)))
      .limit(1)
      .return((a) => ({ status: a.status }))
  )

  const event = evRows[0]
  if (!event) return
  const existing = existingRows[0]

  let targetStatus: 'going' | 'waitlist' | 'none' = 'going'
  if (existing?.status === 'going') {
    targetStatus = 'none'
  } else if (
    Number(event.capacity ?? 0) > 0 &&
    Number(event.going_count ?? 0) >= Number(event.capacity ?? 0)
  ) {
    targetStatus = 'waitlist'
  }

  if (targetStatus === 'none') {
    await db
      .delete('attends')
      .where((a) => and(a.in.eq(meRec as never), a.out.eq(evRec as never)))
  } else if (existing) {
    await db
      .update('attends')
      .where((a) => and(a.in.eq(meRec as never), a.out.eq(evRec as never)))
      .merge({ status: targetStatus } as never)
  } else {
    await db
      .relate('attends', meRec, evRec)
      .set({
        status: targetStatus,
        plus_one: 0,
        show_card: true,
        note: '',
        reminder: true
      } as never)
  }
}
