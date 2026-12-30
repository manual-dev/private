import { rawId, recordId, surql, surqlBatch } from '#database'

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
  const [rows, err] = await surql<SocialMemberRow>`
    SELECT id, name, handle, role, avatar, banner, online, illustrated,
           following, bio, location, joined, followers, following_count, website
    FROM user
  `
  if (err) {
    throw err
  }
  const list: SocialMember[] = rows.map((row) => ({
    id: rawId(row.id),
    name: row.name,
    handle: row.handle,
    role: row.role ?? undefined,
    avatar: row.avatar,
    banner: row.banner,
    online: Boolean(row.online),
    illustrated: Boolean(row.illustrated),
    following: Boolean(row.following),
    bio: row.bio,
    location: row.location,
    joined: row.joined,
    followers: row.followers ?? 0,
    followingCount: row.following_count ?? 0,
    website: row.website ?? undefined
  }))
  const byId: Record<string, SocialMember> = {}
  for (const m of list) {
    byId[m.id] = m
  }
  return { list, byId }
}

function getSocialPostsBatch(options?: {
  authorId?: string
  postId?: string
}) {
  if (options?.postId) {
    const pRec = recordId('social_post', options.postId)
    return surqlBatch<[SocialPostRow[], SocialReplyRow[]]>`
      SELECT * FROM ${pRec} LIMIT 1;
      SELECT * FROM social_reply WHERE post = ${pRec} OR post_id = ${options.postId} ORDER BY sort_order ASC;
    `
  }
  if (options?.authorId) {
    const aRec = recordId('user', options.authorId)
    return surqlBatch<[SocialPostRow[], SocialReplyRow[]]>`
      SELECT * FROM social_post
      WHERE author_id = ${options.authorId} OR author = ${aRec}
      ORDER BY is_arrival DESC, sort_order ASC, created_at DESC;
      SELECT * FROM social_reply ORDER BY sort_order ASC;
    `
  }
  return surqlBatch<[SocialPostRow[], SocialReplyRow[]]>`
    SELECT * FROM social_post
    ORDER BY is_arrival DESC, sort_order ASC, created_at DESC;
    SELECT * FROM social_reply ORDER BY sort_order ASC;
  `
}

export async function getSocialPosts(options?: {
  authorId?: string
  postId?: string
}): Promise<{ posts: SocialPost[]; arrivals: SocialPost[] }> {
  const [batch, err] = await getSocialPostsBatch(options)

  if (err) {
    throw err
  }

  const [postRows, replyRows] = batch
  const repliesByPost = new Map<string, SocialPost['replies']>()
  for (const row of replyRows) {
    const pid = rawId(row.post_id ?? (row as unknown as { post?: string }).post ?? '')
    const list = repliesByPost.get(pid) ?? []
    list.push({
      id: rawId(row.id),
      authorId: rawId(row.author_id ?? (row as unknown as { author?: string }).author ?? ''),
      time: row.time_label ?? '',
      text: row.text
    })
    repliesByPost.set(pid, list)
  }

  const posts: SocialPost[] = []
  const arrivals: SocialPost[] = []
  for (const row of postRows) {
    const anyRow = row as unknown as Record<string, unknown>
    const id = rawId(row.id)
    const mapped: SocialPost = {
      id,
      authorId: rawId(row.author_id ?? (anyRow.author as string | undefined) ?? ''),
      time: row.time_label ?? '',
      pinned: Boolean(row.pinned),
      repostedBy: row.reposted_by ?? undefined,
      text: row.text ?? (anyRow.body as string | undefined) ?? '',
      likes: row.likes ?? 0,
      reposts: row.reposts ?? 0,
      defaultLiked: Boolean(row.liked),
      defaultReposted: Boolean(row.reposted),
      defaultSaved: Boolean(row.saved),
      photos: (anyRow.photos as SocialPost['photos']) ?? parseJson<SocialPost['photos']>(row.photos_json),
      swatches: (anyRow.swatches as SocialPost['swatches']) ?? parseJson<SocialPost['swatches']>(row.swatches_json),
      code: (anyRow.code as SocialPost['code']) ?? parseJson<SocialPost['code']>(row.code_json),
      poll: (anyRow.poll as SocialPost['poll']) ?? parseJson<SocialPost['poll']>(row.poll_json),
      quote: (anyRow.quote as SocialPost['quote']) ?? parseJson<SocialPost['quote']>(row.quote_json),
      link: (anyRow.link as SocialPost['link']) ?? parseJson<SocialPost['link']>(row.link_json),
      threadNotes: (anyRow.thread_notes as SocialPost['threadNotes']) ?? parseJson<SocialPost['threadNotes']>(
        row.thread_notes_json
      ),
      replies: repliesByPost.get(id) ?? []
    }
    if (
      Boolean(row.is_arrival) &&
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
