import { sql } from '#database'

export const SOCIAL_CURRENT_USER_ID = 'nina'

export interface SocialMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  online?: boolean
  illustrated?: boolean
  following: boolean
  bio: string
  location: string
  joined: string
  followers: number
  followingCount: number
  website?: string
}

export interface SocialPost {
  id: string
  authorId: string
  time: string
  text: string
  likes: number
  reposts: number
  repostedBy?: string
  pinned?: boolean
  defaultLiked?: boolean
  defaultReposted?: boolean
  defaultSaved?: boolean
  photos?: Array<{
    src: string
    alt: string
    caption: string
    meta?: string
  }>
  poll?: {
    question: string
    closesIn: string
    options: Array<{ id: string; label: string; votes: number }>
  }
  quote?: {
    postId?: string
    authorId: string
    time: string
    text: string
  }
  link?: {
    href: string
    domain: string
    title: string
    excerpt: string
    meta: string
    image: string
  }
  code?: {
    filename: string
    language: string
    code: string
  }
  swatches?: Array<{
    id: string
    name: string
    bg: string
    surface: string
    accent: string
    ink: string
  }>
  threadNotes?: Array<{
    id: string
    time: string
    text: string
  }>
  replies: Array<{
    id: string
    authorId: string
    time: string
    text: string
  }>
}

interface SocialMemberRow {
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

interface SocialPostRow {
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

interface SocialReplyRow {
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

export async function getSocialMembers(): Promise<{
  list: SocialMember[]
  byId: Record<string, SocialMember>
}> {
  const [rows, err] = await sql<SocialMemberRow>`SELECT * FROM users`
  if (err) {
    throw err
  }
  const list: SocialMember[] = rows.map((row) => ({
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
  }))
  const byId: Record<string, SocialMember> = {}
  for (const m of list) {
    byId[m.id] = m
  }
  return { list, byId }
}

function querySocialPosts(options?: {
  authorId?: string
  postId?: string
}) {
  if (options?.postId) {
    return sql<SocialPostRow>`
      SELECT * FROM social_posts WHERE id = ${options.postId} LIMIT 1
    `
  }
  if (options?.authorId) {
    return sql<SocialPostRow>`
      SELECT * FROM social_posts
      WHERE author_id = ${options.authorId}
      ORDER BY is_arrival DESC, sort_order ASC
    `
  }
  return sql<SocialPostRow>`
    SELECT * FROM social_posts
    ORDER BY is_arrival DESC, sort_order ASC
  `
}

export async function getSocialPosts(options?: {
  authorId?: string
  postId?: string
}): Promise<{ posts: SocialPost[]; arrivals: SocialPost[] }> {
  const [postRes, replyRes] = await Promise.all([
    querySocialPosts(options),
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

  const repliesByPost = new Map<string, SocialPost['replies']>()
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
    const mapped: SocialPost = {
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
      threadNotes: parseJson<SocialPost['threadNotes']>(
        row.thread_notes_json
      ),
      replies: repliesByPost.get(row.id) ?? []
    }
    if (
      row.is_arrival === 1 &&
      !options?.authorId &&
      !options?.postId
    ) {
      arrivals.push(mapped)
    } else {
      posts.push(mapped)
    }
  }

  return { posts, arrivals }
}
