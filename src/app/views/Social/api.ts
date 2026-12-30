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
  quote?: SocialPost['quote'] | null
  link?: SocialPost['link'] | null
  thread_notes?: SocialPost['threadNotes'] | null
  created_at?: string
}

interface SocialPollRow {
  post: RecordId
  question: string
  closes_in?: string
  options?: Array<{ id: string; label: string; votes: number }>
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

  const [rows, edges] = await db
    .query<[SocialMemberRow[], Array<{ in: RecordId; out: RecordId }>]>(surql`
      SELECT
        id, name, handle, role, avatar, banner, online, illustrated,
        bio, location, joined, website
      FROM user;
      SELECT in, out FROM follows;
    `)
    .collect()

  const followersMap = new Map<string, number>()
  const followingMap = new Map<string, number>()
  const followingSet = new Set<string>()
  for (const edge of edges ?? []) {
    const src = idStr(edge.in)
    const dst = idStr(edge.out)
    followingMap.set(src, (followingMap.get(src) ?? 0) + 1)
    followersMap.set(dst, (followersMap.get(dst) ?? 0) + 1)
    if (user && src === user.id) {
      followingSet.add(dst)
    }
  }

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
      followers: followersMap.get(id) ?? 0,
      followingCount: followingMap.get(id) ?? 0,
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

  const postFields = surql`
    id, author, sort_order, is_arrival, pinned, reposted_by, body,
    likes, reposts, photos, swatches, code, quote, link, thread_notes, created_at
  `
  const postQuery = options?.postId
    ? surql`SELECT ${postFields} FROM ${new RecordId('social_post', idStr(options.postId))} LIMIT 1;`
    : options?.authorId
      ? surql`SELECT ${postFields} FROM social_post WHERE author = ${new RecordId('user', idStr(options.authorId))} ORDER BY is_arrival DESC, sort_order ASC, created_at DESC LIMIT 100;`
      : surql`SELECT ${postFields} FROM social_post ORDER BY is_arrival DESC, sort_order ASC, created_at DESC LIMIT 100;`

  const [postRows] = await db.query<[SocialPostRow[]]>(postQuery).collect()
  const postIds = (postRows ?? []).map((r) => r.id)
  if (postIds.length === 0) {
    return { posts: [], arrivals: [] }
  }

  const [replyRows, pollRows, savedRows, likedRows] = await db
    .query<
      [
        SocialReplyRow[],
        SocialPollRow[],
        Array<{ out: RecordId }>,
        Array<{ out: RecordId }>
      ]
    >(surql`
      SELECT id, post, author, body, sort_order, created_at
        FROM social_reply WHERE post IN ${postIds} ORDER BY sort_order ASC, created_at ASC;
      SELECT post, question, closes_in, options
        FROM social_poll WHERE post IN ${postIds};
      SELECT out FROM bookmarked WHERE in = $auth.id AND out IN ${postIds};
      SELECT out FROM reacted WHERE in = $auth.id AND out IN ${postIds} AND emoji = '❤️';
    `)
    .collect()

  const savedSet = new Set((savedRows ?? []).map((r) => idStr(r.out)))
  const likedSet = new Set((likedRows ?? []).map((r) => idStr(r.out)))

  const pollByPost = new Map<string, SocialPost['poll']>()
  for (const p of pollRows ?? []) {
    pollByPost.set(idStr(p.post), {
      question: p.question,
      closesIn: p.closes_in ?? '',
      options: Array.isArray(p.options) ? p.options : []
    })
  }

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
      poll: pollByPost.get(id),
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
