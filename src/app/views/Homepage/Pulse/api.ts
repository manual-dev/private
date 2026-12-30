import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime, formatShortDate } from '../../../lib/format.ts'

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

function parsePrefixedTarget(rawId: string): RecordId | null {
  for (const [prefix, table] of Object.entries(PULSE_TABLES)) {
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

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const raw =
    typeof data.itemId === 'string'
      ? data.itemId.trim().slice(0, 120)
      : ''
  const itemRec = parsePrefixedTarget(raw)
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
