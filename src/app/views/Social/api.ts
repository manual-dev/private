import { RecordId, getSession, idStr, surql } from '#database'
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

interface SocialPostProjected {
  id: string
  authorId: string
  isArrival?: boolean
  pinned?: boolean
  repostedBy?: string | null
  text: string
  likes: number
  reposts: number
  defaultLiked: boolean
  defaultSaved: boolean
  photos?: SocialPost['photos'] | null
  swatches?: SocialPost['swatches'] | null
  code?: SocialPost['code'] | null
  quote?: SocialPost['quote'] | null
  link?: SocialPost['link'] | null
  threadNotes?: SocialPost['threadNotes'] | null
  createdAt?: string | Date
  poll?: SocialPost['poll'] | null
  replies: Array<{
    id: string
    authorId: string
    createdAt?: string | Date
    text: string
  }>
}

export async function getSocialMembers(): Promise<{
  list: SocialMember[]
  byId: Record<string, SocialMember>
}> {
  const db = await getSession()

  const [rows] = await db
    .query<[SocialMember[]]>(surql`
      SELECT
        record::id(id) AS id,
        name,
        handle,
        role,
        avatar,
        banner,
        online,
        illustrated,
        bio,
        location,
        joined,
        website,
        count(<-follows) AS followers,
        count(->follows) AS followingCount,
        ($auth.id != NONE AND $auth.id IN <-follows<-user) AS following
      FROM user
    `)
    .collect()

  const list = (rows ?? []).map((m) => ({
    ...m,
    role: m.role ?? undefined,
    website: m.website ?? undefined
  }))
  const byId: Record<string, SocialMember> = {}
  for (const m of list) byId[m.id] = m
  return { list, byId }
}

export async function getSocialPosts(options?: {
  authorId?: string
  postId?: string
}): Promise<{ posts: SocialPost[]; arrivals: SocialPost[] }> {
  const db = await getSession()
  const postRec = options?.postId
    ? new RecordId('social_post', idStr(options.postId))
    : null
  const authorRec = options?.authorId
    ? new RecordId('user', idStr(options.authorId))
    : null

  const [rows] = await db
    .query<[SocialPostProjected[]]>(surql`
      SELECT
        record::id(id) AS id,
        record::id(author) AS authorId,
        is_arrival AS isArrival,
        pinned,
        IF reposted_by != NONE { record::id(reposted_by) } ELSE { NONE } AS repostedBy,
        body AS text,
        likes,
        reposts,
        (count(SELECT id FROM reacted WHERE in = $auth.id AND out = $parent.id AND emoji = '❤️') > 0) AS defaultLiked,
        (count(SELECT id FROM bookmarked WHERE in = $auth.id AND out = $parent.id) > 0) AS defaultSaved,
        photos,
        swatches,
        code,
        quote,
        link,
        thread_notes AS threadNotes,
        created_at AS createdAt,
        (SELECT question, closes_in AS closesIn, options FROM social_poll WHERE post = $parent.id LIMIT 1)[0] AS poll,
        (
          SELECT record::id(id) AS id, record::id(author) AS authorId, created_at AS createdAt, body AS text
          FROM social_reply
          WHERE post = $parent.id
          ORDER BY sort_order ASC, created_at ASC
        ) AS replies
      FROM social_post
      WHERE (${postRec === null} OR id = ${postRec})
        AND (${authorRec === null} OR author = ${authorRec})
      ORDER BY is_arrival DESC, sort_order ASC, created_at DESC
      LIMIT 100
    `)
    .collect()

  const posts: SocialPost[] = []
  const arrivals: SocialPost[] = []
  for (const row of rows ?? []) {
    const mapped: SocialPost = {
      id: row.id,
      authorId: row.authorId,
      time: formatTimeAgoCompact(row.createdAt),
      pinned: Boolean(row.pinned),
      repostedBy: row.repostedBy ?? undefined,
      text: row.text ?? '',
      likes: Number(row.likes ?? 0),
      reposts: Number(row.reposts ?? 0),
      defaultLiked: Boolean(row.defaultLiked),
      defaultReposted: false,
      defaultSaved: Boolean(row.defaultSaved),
      photos: row.photos ?? undefined,
      swatches: row.swatches ?? undefined,
      code: row.code ?? undefined,
      poll: row.poll ?? undefined,
      quote: row.quote ?? undefined,
      link: row.link ?? undefined,
      threadNotes: row.threadNotes ?? undefined,
      replies: (row.replies ?? []).map((r) => ({
        id: r.id,
        authorId: r.authorId,
        time: formatTimeAgoCompact(r.createdAt),
        text: r.text ?? ''
      }))
    }
    if (row.isArrival && !options?.authorId && !options?.postId) {
      arrivals.push(mapped)
    } else {
      posts.push(mapped)
    }
  }

  return { posts, arrivals }
}
