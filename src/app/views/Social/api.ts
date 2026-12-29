import { sql } from '#database'

import type {
  SocialMember,
  SocialPost,
  SocialReply,
  TrendingTopic
} from './types.ts'

export const SOCIAL_CURRENT_USER_ID = 'nina'

export interface SocialMemberRow {
  id: string
  name: string
  handle: string
  role: string | null
  avatar: string
  banner: string
  online: number
  illustrated: number
  following: number
  bio: string
  location: string
  joined: string
  followers: number
  following_count: number
  website: string | null
}

export interface SocialPostRow {
  id: string
  author_id: string
  time_label: string
  sort_order: number
  is_arrival: number
  pinned: number
  reposted_by: string | null
  text: string
  likes: number
  reposts: number
  liked: number
  reposted: number
  saved: number
  photos_json: string | null
  swatches_json: string | null
  code_json: string | null
  poll_json: string | null
  quote_json: string | null
  link_json: string | null
  thread_notes_json: string | null
}

export interface SocialReplyRow {
  id: string
  post_id: string
  author_id: string
  time_label: string
  sort_order: number
  text: string
}

function parseJson<T>(raw: string | null): T | undefined {
  if (!raw) {
    return undefined
  }
  try {
    return JSON.parse(raw) as T
  } catch {
    return undefined
  }
}

export function mapSocialMember(row: SocialMemberRow): SocialMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar,
    banner: row.banner,
    online: row.online === 1,
    illustrated: row.illustrated === 1,
    following: row.following === 1,
    bio: row.bio,
    location: row.location,
    joined: row.joined,
    followers: row.followers,
    followingCount: row.following_count,
    website: row.website ?? undefined
  }
}

export function mapSocialPost(
  row: SocialPostRow,
  replies: SocialReply[]
): SocialPost {
  return {
    id: row.id,
    authorId: row.author_id,
    time: row.time_label,
    pinned: row.pinned === 1,
    repostedBy: row.reposted_by ?? undefined,
    text: row.text,
    likes: row.likes,
    reposts: row.reposts,
    defaultLiked: row.liked === 1,
    defaultReposted: row.reposted === 1,
    defaultSaved: row.saved === 1,
    photos: parseJson<SocialPost['photos']>(row.photos_json),
    swatches: parseJson<SocialPost['swatches']>(row.swatches_json),
    code: parseJson<SocialPost['code']>(row.code_json),
    poll: parseJson<SocialPost['poll']>(row.poll_json),
    quote: parseJson<SocialPost['quote']>(row.quote_json),
    link: parseJson<SocialPost['link']>(row.link_json),
    threadNotes: parseJson<SocialPost['threadNotes']>(row.thread_notes_json),
    replies
  }
}

export async function getSocialMembers(): Promise<{
  list: SocialMember[]
  byId: Record<string, SocialMember>
  onlineIds: string[]
}> {
  const [rows, err] = await sql<SocialMemberRow>`SELECT * FROM social_members`
  if (err) {
    throw err
  }
  const list = rows.map(mapSocialMember)
  const byId: Record<string, SocialMember> = {}
  const onlineIds: string[] = []
  for (const m of list) {
    byId[m.id] = m
    if (m.online) {
      onlineIds.push(m.id)
    }
  }
  return { list, byId, onlineIds }
}

export async function findSocialMemberByHandleOrId(
  raw: string
): Promise<SocialMember | undefined> {
  const cleaned = decodeURIComponent(raw).trim().replace(/^@/, '').toLowerCase()
  if (!cleaned) {
    return undefined
  }
  const { list } = await getSocialMembers()
  return list.find(
    (m) =>
      m.id.toLowerCase() === cleaned ||
      m.handle.replace(/^@/, '').toLowerCase() === cleaned
  )
}

export async function getSocialTopics(): Promise<TrendingTopic[]> {
  const [rows, err] = await sql<TrendingTopic>`
    SELECT tag, category, posts, trend FROM social_topics ORDER BY trend DESC
  `
  if (err) {
    throw err
  }
  return rows
}

export async function getSocialPosts(options?: {
  includeArrivals?: boolean
  authorId?: string
  postId?: string
}): Promise<{ posts: SocialPost[]; arrivals: SocialPost[] }> {
  const [postRes, replyRes] = await Promise.all([
    options?.postId
      ? sql<SocialPostRow>`SELECT * FROM social_posts WHERE id = ${options.postId} LIMIT 1`
      : options?.authorId
        ? sql<SocialPostRow>`
            SELECT * FROM social_posts
            WHERE author_id = ${options.authorId}
            ORDER BY is_arrival DESC, sort_order ASC
          `
        : sql<SocialPostRow>`
            SELECT * FROM social_posts
            ORDER BY is_arrival DESC, sort_order ASC
          `,
    sql<SocialReplyRow>`
      SELECT * FROM social_replies ORDER BY sort_order ASC
    `
  ])

  if (postRes[1]) {
    throw postRes[1]
  }
  if (replyRes[1]) {
    throw replyRes[1]
  }

  const repliesByPost = new Map<string, SocialReply[]>()
  for (const row of replyRes[0]) {
    const list = repliesByPost.get(row.post_id) ?? []
    list.push({
      id: row.id,
      authorId: row.author_id,
      time: row.time_label,
      text: row.text
    })
    repliesByPost.set(row.post_id, list)
  }

  const posts: SocialPost[] = []
  const arrivals: SocialPost[] = []
  for (const row of postRes[0]) {
    const mapped = mapSocialPost(row, repliesByPost.get(row.id) ?? [])
    if (row.is_arrival === 1 && !options?.authorId && !options?.postId) {
      if (options?.includeArrivals !== false) {
        arrivals.push(mapped)
      }
    } else {
      posts.push(mapped)
    }
  }

  return { posts, arrivals }
}
