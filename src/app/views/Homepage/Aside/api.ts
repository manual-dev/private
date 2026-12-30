import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime } from '../../../lib/format.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

export interface SavedPulseItem {
  id: string
  app: string
  title: string
  href: string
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

export async function listSavedPulseItems(): Promise<
  SavedPulseItem[]
> {
  const db = await getSession()
  const [forumRows, blogRows, socialRows, wikiRows, marketRows, eventRows] =
    await db
      .query<
        [
          Array<{ id: RecordId; title: string }>,
          Array<{ id: RecordId; slug?: string; title: string }>,
          Array<{ id: RecordId; author_name?: string }>,
          Array<{ id: RecordId; title: string }>,
          Array<{ id: RecordId; title: string }>,
          Array<{ id: RecordId; title: string }>
        ]
      >(surql`
        SELECT id, title FROM forum_thread ORDER BY created_at DESC LIMIT 2;
        SELECT id, slug, title FROM blog_post ORDER BY published_at DESC LIMIT 2;
        SELECT id, author.name AS author_name FROM social_post ORDER BY created_at DESC LIMIT 1;
        SELECT id, title FROM wiki_page ORDER BY updated_at DESC LIMIT 1;
        SELECT id, title FROM marketplace_listing WHERE mode != 'iso' ORDER BY posted_at DESC LIMIT 1;
        SELECT id, title FROM event ORDER BY starts_at ASC LIMIT 1;
      `)
      .collect()

  const items: SavedPulseItem[] = []
  if (forumRows?.[0]) {
    const id = idStr(forumRows[0].id)
    items.push({
      id: `p-forum-${id}`,
      app: 'Forum',
      title: forumRows[0].title,
      href: `/forum/${encodeURIComponent(id)}`
    })
  }
  if (blogRows?.[0]) {
    const id = idStr(blogRows[0].id)
    items.push({
      id: `p-blog-${id}`,
      app: 'Blog',
      title: blogRows[0].title,
      href: `/blog/${encodeURIComponent(blogRows[0].slug ?? id)}`
    })
  }
  if (socialRows?.[0]) {
    const id = idStr(socialRows[0].id)
    items.push({
      id: `p-social-${id}`,
      app: 'Social',
      title: `Short note from ${socialRows[0].author_name ?? 'member'}`,
      href: `/social/post/${encodeURIComponent(id)}`
    })
  }
  if (wikiRows?.[0]) {
    const id = idStr(wikiRows[0].id)
    items.push({
      id: `p-wiki-${id}`,
      app: 'Wiki',
      title: wikiRows[0].title,
      href: `/wiki/page/${encodeURIComponent(id)}`
    })
  }
  if (marketRows?.[0]) {
    const id = idStr(marketRows[0].id)
    items.push({
      id: `p-market-${id}`,
      app: 'Marketplace',
      title: marketRows[0].title,
      href: `/marketplace/item/${encodeURIComponent(id)}`
    })
  }
  if (eventRows?.[0]) {
    const id = idStr(eventRows[0].id)
    items.push({
      id: `p-event-${id}`,
      app: 'Events',
      title: eventRows[0].title,
      href: `/events/${encodeURIComponent(id)}`
    })
  }
  return items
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

  const itemRec = parsePrefixedTarget(
    str(data.itemId).slice(0, 120),
    PULSE_TABLES
  )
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
