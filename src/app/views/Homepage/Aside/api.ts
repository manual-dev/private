import { asRoot, rawId, recordId, surql, surqlBatch, surqlOne } from '#database'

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

export async function listSavedPulseItems(): Promise<
  SavedPulseItem[]
> {
  const [results, err] = await surqlBatch`
    SELECT id, title FROM forum_thread ORDER BY created_at DESC LIMIT 2;
    SELECT id, slug, title FROM blog_post ORDER BY published_at DESC LIMIT 2;
    SELECT id, author.name AS author_name FROM social_post LIMIT 1;
    SELECT id, title FROM wiki_page ORDER BY updated_at DESC LIMIT 1;
    SELECT id, title FROM marketplace_listing WHERE mode != 'iso' ORDER BY posted_at DESC LIMIT 1;
    SELECT id, title FROM event ORDER BY start_iso ASC LIMIT 1;
  `
  if (err) {
    throw err
  }
  const forumRows = (results[0] ?? []) as Array<{ id: unknown; title: string }>
  const blogRows = (results[1] ?? []) as Array<{
    id: unknown
    slug?: string
    title: string
  }>
  const socialRows = (results[2] ?? []) as Array<{
    id: unknown
    author_name?: string
  }>
  const wikiRows = (results[3] ?? []) as Array<{ id: unknown; title: string }>
  const marketRows = (results[4] ?? []) as Array<{ id: unknown; title: string }>
  const eventRows = (results[5] ?? []) as Array<{ id: unknown; title: string }>

  const items: SavedPulseItem[] = []
  if (forumRows[0]) {
    const id = rawId(forumRows[0].id)
    items.push({
      id: `p-forum-${id}`,
      app: 'Forum',
      title: forumRows[0].title,
      href: `/forum/${encodeURIComponent(id)}`
    })
  }
  if (blogRows[0]) {
    const id = rawId(blogRows[0].id)
    items.push({
      id: `p-blog-${id}`,
      app: 'Blog',
      title: blogRows[0].title,
      href: `/blog/${encodeURIComponent(blogRows[0].slug ?? id)}`
    })
  }
  if (socialRows[0]) {
    const id = rawId(socialRows[0].id)
    items.push({
      id: `p-social-${id}`,
      app: 'Social',
      title: `Short note from ${socialRows[0].author_name ?? 'member'}`,
      href: `/social/post/${encodeURIComponent(id)}`
    })
  }
  if (wikiRows[0]) {
    const id = rawId(wikiRows[0].id)
    items.push({
      id: `p-wiki-${id}`,
      app: 'Wiki',
      title: wikiRows[0].title,
      href: `/wiki/page/${encodeURIComponent(id)}`
    })
  }
  if (marketRows[0]) {
    const id = rawId(marketRows[0].id)
    items.push({
      id: `p-market-${id}`,
      app: 'Marketplace',
      title: marketRows[0].title,
      href: `/marketplace/item/${encodeURIComponent(id)}`
    })
  }
  if (eventRows[0]) {
    const id = rawId(eventRows[0].id)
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

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) {
    return
  }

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
  if (!raw) {
    return
  }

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
