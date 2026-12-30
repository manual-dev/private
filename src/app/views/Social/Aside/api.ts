import { RecordId, getSession, idStr, surql } from '#database'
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

export async function getAsideMembers(): Promise<{
  byId: Record<string, AsideMember>
  onlineIds: string[]
  currentUserId: string | null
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
  const byId: Record<string, AsideMember> = {}
  const onlineIds: string[] = []
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    const member: AsideMember = {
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
    byId[id] = member
    if (member.online) onlineIds.push(id)
  }
  return { byId, onlineIds, currentUserId: user?.id ?? null }
}

export async function getAsideTopics(): Promise<AsideTopic[]> {
  const db = await getSession()
  const [rows] = await db
    .query<[AsideTopic[]]>(surql`
      SELECT tag, category, posts, trend FROM social_topic ORDER BY trend DESC
    `)
    .collect()
  return rows ?? []
}

export async function toggleFollowMember({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const memberId =
    typeof data.memberId === 'string' ? idStr(data.memberId) : ''
  if (!memberId || memberId === user.id) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const targetRec = new RecordId('user', memberId)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM follows WHERE in = ${uRec} AND out = ${targetRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE follows WHERE in = ${uRec} AND out = ${targetRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${uRec}->follows->${targetRec}`)
      .collect()
  }
}
