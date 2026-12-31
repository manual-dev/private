import { RecordId, and, db, getUserEdgeTargetIds, idStr } from '#db'
import { getCurrentUser } from '../../lib/auth.ts'
import { formatTimeAgoCompact } from '../../lib/format.ts'

import type {
  KeyedPollOption,
  SocialCode,
  SocialLink,
  SocialPhoto,
  SocialQuote,
  SocialSwatch,
  SocialThreadNote,
  UserRecord
} from '#db'

export type SocialMember = Pick<
  UserRecord,
  'name' | 'handle' | 'avatar' | 'banner' | 'bio' | 'location' | 'joined'
> & {
  id: string
  role?: UserRecord['role']
  online?: UserRecord['online']
  illustrated?: UserRecord['illustrated']
  following: boolean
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
  photos?: SocialPhoto[]
  poll?: {
    question: string
    closesIn: string
    options: KeyedPollOption[]
  }
  quote?: SocialQuote
  link?: SocialLink
  code?: SocialCode
  swatches?: SocialSwatch[]
  threadNotes?: SocialThreadNote[]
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
  const user = await getCurrentUser()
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
  const user = await getCurrentUser()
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
      options: poll.options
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
      photos: row.photos ?? undefined,
      swatches: row.swatches ?? undefined,
      code: row.code ?? undefined,
      poll: pollsByPost.get(pid),
      quote: row.quote ?? undefined,
      link: row.link ?? undefined,
      threadNotes: row.thread_notes ?? undefined,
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
