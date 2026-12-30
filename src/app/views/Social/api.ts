import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../lib/auth.ts'
import { formatTimeAgoCompact } from '../../lib/format.ts'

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
  id: RecordId
  name: string
  handle: string
  role?: string | null
  avatar?: string
  banner?: string
  online?: boolean
  illustrated?: boolean
  bio?: string
  location?: string
  joined?: string
  website?: string | null
  followers_count?: number
  following_count?: number
}

interface SocialPostRow {
  id: RecordId
  author: RecordId
  sort_order?: number
  is_arrival?: boolean
  pinned?: boolean
  reposted_by?: RecordId | null
  body?: string
  likes?: number
  reposts?: number
  photos?: SocialPost['photos'] | null
  swatches?: SocialPost['swatches'] | null
  code?: SocialPost['code'] | null
  poll?: SocialPost['poll'] | null
  quote?: SocialPost['quote'] | null
  link?: SocialPost['link'] | null
  thread_notes?: SocialPost['threadNotes'] | null
  created_at?: string
}

interface SocialReplyRow {
  id: RecordId
  post: RecordId
  author: RecordId
  body?: string
  sort_order?: number
  created_at?: string
}

export async function getSocialMembers(): Promise<{
  list: SocialMember[]
  byId: Record<string, SocialMember>
}> {
  const user = await getCurrentUser()
  const db = await getSession()
  const uRec = user
    ? new RecordId('user', user.id)
    : new RecordId('user', '__guest__')

  const [rows, followRows] = await db
    .query<[SocialMemberRow[], Array<{ out: RecordId }>]>(surql`
      SELECT
        id, name, handle, role, avatar, banner, online, illustrated,
        bio, location, joined, website,
        (SELECT count() AS c FROM follows WHERE out = $parent.id GROUP ALL)[0].c ?? 0 AS followers_count,
        (SELECT count() AS c FROM follows WHERE in = $parent.id GROUP ALL)[0].c ?? 0 AS following_count
      FROM user;

      SELECT out FROM follows WHERE in = ${uRec};
    `)
    .collect()

  const followingSet = new Set((followRows ?? []).map((f) => idStr(f.out)))
  const list: SocialMember[] = (rows ?? []).map((row) => {
    const id = idStr(row.id)
    return {
      id,
      name: row.name,
      handle: row.handle,
      role: row.role ?? undefined,
      avatar: row.avatar ?? '',
      banner: row.banner ?? '',
      online: Boolean(row.online),
      illustrated: Boolean(row.illustrated),
      following: Boolean(user && followingSet.has(id)),
      bio: row.bio ?? '',
      location: row.location ?? '',
      joined: row.joined ?? '',
      followers: Number(row.followers_count ?? 0),
      followingCount: Number(row.following_count ?? 0),
      website: row.website ?? undefined
    }
  })

  const byId: Record<string, SocialMember> = {}
  for (const m of list) byId[m.id] = m
  return { list, byId }
}

export async function getSocialPosts(options?: {
  authorId?: string
  postId?: string
}): Promise<{ posts: SocialPost[]; arrivals: SocialPost[] }> {
  const user = await getCurrentUser()
  const db = await getSession()
  const uRec = user
    ? new RecordId('user', user.id)
    : new RecordId('user', '__guest__')

  const postQuery = options?.postId
    ? surql`SELECT * FROM ${new RecordId('social_post', idStr(options.postId))} LIMIT 1;`
    : options?.authorId
      ? surql`SELECT * FROM social_post WHERE author = ${new RecordId('user', idStr(options.authorId))} ORDER BY is_arrival DESC, sort_order ASC, created_at DESC;`
      : surql`SELECT * FROM social_post ORDER BY is_arrival DESC, sort_order ASC, created_at DESC;`

  const [postRows] = await db.query<[SocialPostRow[]]>(postQuery).collect()
  const [replyRows, savedRows, likedRows] = await db
    .query<
      [
        SocialReplyRow[],
        Array<{ out: RecordId }>,
        Array<{ out: RecordId }>
      ]
    >(surql`
      SELECT * FROM social_reply ORDER BY sort_order ASC, created_at ASC;
      SELECT out FROM bookmarked WHERE in = ${uRec} AND record::tb(out) = 'social_post';
      SELECT out FROM reacted WHERE in = ${uRec} AND record::tb(out) = 'social_post' AND emoji = '❤️';
    `)
    .collect()

  const savedSet = new Set((savedRows ?? []).map((r) => idStr(r.out)))
  const likedSet = new Set((likedRows ?? []).map((r) => idStr(r.out)))

  const repliesByPost = new Map<string, SocialPost['replies']>()
  for (const row of replyRows ?? []) {
    const pid = idStr(row.post)
    const list = repliesByPost.get(pid) ?? []
    list.push({
      id: idStr(row.id),
      authorId: idStr(row.author),
      time: formatTimeAgoCompact(row.created_at),
      text: row.body ?? ''
    })
    repliesByPost.set(pid, list)
  }

  const posts: SocialPost[] = []
  const arrivals: SocialPost[] = []
  for (const row of postRows ?? []) {
    const id = idStr(row.id)
    const mapped: SocialPost = {
      id,
      authorId: idStr(row.author),
      time: formatTimeAgoCompact(row.created_at),
      pinned: Boolean(row.pinned),
      repostedBy: row.reposted_by ? idStr(row.reposted_by) : undefined,
      text: row.body ?? '',
      likes: Number(row.likes ?? 0),
      reposts: Number(row.reposts ?? 0),
      defaultLiked: Boolean(user && likedSet.has(id)),
      defaultReposted: false,
      defaultSaved: Boolean(user && savedSet.has(id)),
      photos: row.photos ?? undefined,
      swatches: row.swatches ?? undefined,
      code: row.code ?? undefined,
      poll: row.poll ?? undefined,
      quote: row.quote ?? undefined,
      link: row.link ?? undefined,
      threadNotes: row.thread_notes ?? undefined,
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
