import { sql } from '#database'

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

export async function listSavedPulseItems(): Promise<
  SavedPulseItem[]
> {
  const [
    [forumRows],
    [blogRows],
    [socialRows],
    [wikiRows],
    [marketRows],
    [eventRows]
  ] = await Promise.all([
    sql<{ id: string; title: string }>`
      SELECT id, title FROM forum_threads ORDER BY created_at DESC LIMIT 2
    `,
    sql<{ id: string; slug: string; title: string }>`
      SELECT id, slug, title FROM blog_posts ORDER BY published_at DESC LIMIT 2
    `,
    sql<{ id: string; author_name: string }>`
      SELECT p.id, m.name AS author_name
      FROM social_posts p
      JOIN users m ON m.id = p.author_id
      ORDER BY p.sort_order ASC
      LIMIT 1
    `,
    sql<{ id: string; title: string }>`
      SELECT id, title
      FROM wiki_pages
      ORDER BY CASE WHEN status = 'stale' THEN 0 ELSE 1 END, updated_at DESC
      LIMIT 1
    `,
    sql<{ id: string; title: string }>`
      SELECT id, title FROM marketplace_listings WHERE mode != 'iso' ORDER BY posted_at DESC LIMIT 1
    `,
    sql<{ id: string; title: string }>`
      SELECT id, title FROM events_items ORDER BY start_iso ASC LIMIT 1
    `
  ])

  const items: SavedPulseItem[] = []
  if (forumRows[0]) {
    items.push({
      id: `p-forum-${forumRows[0].id}`,
      app: 'Forum',
      title: forumRows[0].title,
      href: `/forum/${encodeURIComponent(forumRows[0].id)}`
    })
  }
  if (blogRows[0]) {
    items.push({
      id: `p-blog-${blogRows[0].id}`,
      app: 'Blog',
      title: blogRows[0].title,
      href: `/blog/${encodeURIComponent(blogRows[0].slug)}`
    })
  }
  if (socialRows[0]) {
    items.push({
      id: `p-social-${socialRows[0].id}`,
      app: 'Social',
      title: `Short note from ${socialRows[0].author_name}`,
      href: `/social/post/${encodeURIComponent(socialRows[0].id)}`
    })
  }
  if (wikiRows[0]) {
    items.push({
      id: `p-wiki-${wikiRows[0].id}`,
      app: 'Wiki',
      title: wikiRows[0].title,
      href: `/wiki/page/${encodeURIComponent(wikiRows[0].id)}`
    })
  }
  if (marketRows[0]) {
    items.push({
      id: `p-market-${marketRows[0].id}`,
      app: 'Marketplace',
      title: marketRows[0].title,
      href: `/marketplace/item/${encodeURIComponent(marketRows[0].id)}`
    })
  }
  if (eventRows[0]) {
    items.push({
      id: `p-event-${eventRows[0].id}`,
      app: 'Events',
      title: eventRows[0].title,
      href: `/events/${encodeURIComponent(eventRows[0].id)}`
    })
  }
  return items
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

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) {
    return
  }

  await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${itemId})`
}

export async function clearHomeCatchup({
  data
}: ActionContext): Promise<void> {
  const raw = str(data.itemIds)
  if (!raw) {
    return
  }

  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50)
  for (const id of ids) {
    await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${id})`
  }
}
