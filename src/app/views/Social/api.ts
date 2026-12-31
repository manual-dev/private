import { RecordId, and, getOrm, getUserEdgeTargetIds, idStr } from '#db'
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

export async function getSocialMembers(): Promise<{
  list: SocialMember[]
  byId: Record<string, SocialMember>
}> {
  const [db, user] = await Promise.all([getOrm(), getCurrentUser()])
  const [users, followEdges] = await db.batch(
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      avatar: u.avatar,
      banner: u.banner,
      online: u.online,
      illustrated: u.illustrated,
      bio: u.bio,
      location: u.location,
      joined: u.joined,
      website: u.website
    })),
    db.select('follows').return((e) => ({ in: e.in, out: e.out }))
  )

  const followersCount = new Map<string, number>()
  const followingCount = new Map<string, number>()
  const myFollowing = new Set<string>()
  const myId = user?.id ?? ''

  for (const edge of followEdges) {
    const src = idStr(edge.in)
    const dst = idStr(edge.out)
    followingCount.set(src, (followingCount.get(src) ?? 0) + 1)
    followersCount.set(dst, (followersCount.get(dst) ?? 0) + 1)
    if (myId && src === myId) myFollowing.add(dst)
  }

  const list: SocialMember[] = users.map((u) => {
    const id = idStr(u.id)
    return {
      id,
      name: u.name,
      handle: u.handle,
      role: u.role || undefined,
      avatar: u.avatar,
      banner: u.banner,
      online: u.online,
      illustrated: u.illustrated,
      bio: u.bio,
      location: u.location,
      joined: u.joined,
      website: u.website ?? undefined,
      followers: followersCount.get(id) ?? 0,
      followingCount: followingCount.get(id) ?? 0,
      following: myFollowing.has(id)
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
  const [db, user] = await Promise.all([getOrm(), getCurrentUser()])
  const postRec = options?.postId
    ? new RecordId('social_post', idStr(options.postId))
    : null
  const authorRec = options?.authorId
    ? new RecordId('user', idStr(options.authorId))
    : null

  let postsQuery = db.select('social_post')
  if (postRec && authorRec) {
    postsQuery = postsQuery.where((p) =>
      and(p.id.eq(postRec), p.author.eq(authorRec))
    )
  } else if (postRec) {
    postsQuery = postsQuery.where((p) => p.id.eq(postRec))
  } else if (authorRec) {
    postsQuery = postsQuery.where((p) => p.author.eq(authorRec))
  }

  const [postRows, pollRows, replyRows, savedIds, likedIds] =
    await Promise.all([
      postsQuery
        .orderBy('is_arrival', 'DESC')
        .orderBy('sort_order', 'ASC')
        .orderBy('created_at', 'DESC')
        .limit(100),
      db.select('social_poll'),
      db
        .select('social_reply')
        .orderBy('sort_order', 'ASC')
        .orderBy('created_at', 'ASC'),
      user
        ? getUserEdgeTargetIds('bookmarked', user.id, 'social_post')
        : Promise.resolve(new Set<string>()),
      user
        ? db
            .select('reacted')
            .where((r) =>
              and(
                r.in.eq(new RecordId('user', user.id)),
                r.emoji.eq('❤️')
              )
            )
            .return((r) => ({ out: r.out }))
            .then((rows) => new Set(rows.map((r) => idStr(r.out))))
        : Promise.resolve(new Set<string>())
    ])

  const pollsByPost = new Map<string, NonNullable<SocialPost['poll']>>()
  for (const poll of pollRows) {
    pollsByPost.set(idStr(poll.post), {
      question: poll.question,
      closesIn: poll.closes_in,
      options: poll.options as NonNullable<SocialPost['poll']>['options']
    })
  }

  const repliesByPost = new Map<string, SocialPost['replies']>()
  for (const reply of replyRows) {
    const pid = idStr(reply.post)
    const bucket = repliesByPost.get(pid) ?? []
    bucket.push({
      id: idStr(reply.id),
      authorId: idStr(reply.author),
      time: formatTimeAgoCompact(reply.created_at),
      text: reply.body ?? ''
    })
    repliesByPost.set(pid, bucket)
  }

  const posts: SocialPost[] = []
  const arrivals: SocialPost[] = []
  for (const row of postRows) {
    const pid = idStr(row.id)
    const mapped: SocialPost = {
      id: pid,
      authorId: idStr(row.author),
      time: formatTimeAgoCompact(row.created_at),
      pinned: Boolean(row.pinned),
      repostedBy: row.reposted_by ? idStr(row.reposted_by) : undefined,
      text: row.body ?? '',
      likes: Number(row.likes ?? 0),
      reposts: Number(row.reposts ?? 0),
      defaultLiked: likedIds.has(pid),
      defaultReposted: false,
      defaultSaved: savedIds.has(pid),
      photos: (row.photos as SocialPost['photos']) ?? undefined,
      swatches: (row.swatches as SocialPost['swatches']) ?? undefined,
      code: (row.code as SocialPost['code']) ?? undefined,
      poll: pollsByPost.get(pid),
      quote: (row.quote as SocialPost['quote']) ?? undefined,
      link: (row.link as SocialPost['link']) ?? undefined,
      threadNotes:
        (row.thread_notes as SocialPost['threadNotes']) ?? undefined,
      replies: repliesByPost.get(pid) ?? []
    }
    if (row.is_arrival && !options?.authorId && !options?.postId) {
      arrivals.push(mapped)
    } else {
      posts.push(mapped)
    }
  }

  return { posts, arrivals }
}
