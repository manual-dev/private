import {
  RecordId,
  getOrm,
  getUserEdgeTargetIds,
  idStr,
  toggleUserEdge
} from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface AsideMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  online: boolean
  illustrated: boolean
  following: boolean
  bio: string
  location: string
  joined: string
  followers: number
  followingCount: number
  website?: string
}

export interface AsideTopic {
  tag: string
  category: string
  posts: number
  trend: number
}

export async function getAsideMembers(): Promise<{
  byId: Record<string, AsideMember>
  onlineIds: string[]
  currentUserId: string | null
}> {
  const user = await getCurrentUser()
  const db = await getOrm()

  const [rows, follows] = await db.batch(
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
    db.select('follows').return((f) => ({ in: f.in, out: f.out }))
  )

  const followersMap = new Map<string, number>()
  const followingMap = new Map<string, number>()
  for (const f of follows) {
    const outId = idStr(f.out)
    const inId = idStr(f.in)
    followersMap.set(outId, (followersMap.get(outId) ?? 0) + 1)
    followingMap.set(inId, (followingMap.get(inId) ?? 0) + 1)
  }

  const followingSet = user
    ? await getUserEdgeTargetIds('follows', user.id)
    : new Set<string>()

  const byId: Record<string, AsideMember> = {}
  const onlineIds: string[] = []
  for (const row of rows) {
    const id = idStr(row.id)
    const member: AsideMember = {
      id,
      name: row.name,
      handle: row.handle,
      role: row.role || undefined,
      avatar: row.avatar,
      banner: row.banner,
      online: row.online,
      illustrated: row.illustrated,
      following: followingSet.has(id),
      bio: row.bio,
      location: row.location,
      joined: row.joined,
      followers: followersMap.get(id) ?? 0,
      followingCount: followingMap.get(id) ?? 0,
      website: row.website ?? undefined
    }
    byId[id] = member
    if (member.online) onlineIds.push(id)
  }
  return { byId, onlineIds, currentUserId: user?.id ?? null }
}

export async function getAsideTopics(): Promise<AsideTopic[]> {
  const db = await getOrm()
  return db
    .select('social_topic')
    .orderBy('trend', 'DESC')
    .return((t) => ({
      tag: t.tag,
      category: t.category,
      posts: t.posts,
      trend: t.trend
    }))
}

export async function toggleFollowMember({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return
  const memberId =
    typeof data.memberId === 'string' ? idStr(data.memberId) : ''
  if (!memberId || memberId === user.id) return
  await toggleUserEdge('follows', user.id, new RecordId('user', memberId))
}
