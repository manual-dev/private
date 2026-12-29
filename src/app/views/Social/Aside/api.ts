import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export const CURRENT_USER_ID = 'nina'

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

function mapMember(row: SocialMemberRow): AsideMember {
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

export async function getAsideMembers(): Promise<{
  byId: Record<string, AsideMember>
  onlineIds: string[]
}> {
  const [rows, err] = await sql<SocialMemberRow>`SELECT * FROM social_members`
  if (err) {
    throw err
  }
  const byId: Record<string, AsideMember> = {}
  const onlineIds: string[] = []
  for (const row of rows) {
    const member = mapMember(row)
    byId[member.id] = member
    if (member.online) {
      onlineIds.push(member.id)
    }
  }
  return { byId, onlineIds }
}

export async function getAsideTopics(): Promise<AsideTopic[]> {
  const [rows, err] = await sql<AsideTopic>`
    SELECT tag, category, posts, trend FROM social_topics ORDER BY trend DESC
  `
  if (err) {
    throw err
  }
  return rows
}

export async function toggleFollowMember({
  data
}: ActionContext): Promise<void> {
  const memberId = typeof data.memberId === 'string' ? data.memberId : ''
  if (!memberId) {
    return
  }
  await sql`
    UPDATE social_members
    SET following = CASE WHEN following = 1 THEN 0 ELSE 1 END
    WHERE id = ${memberId}
  `
}
