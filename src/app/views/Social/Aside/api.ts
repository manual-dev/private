import { rawId, surql } from '#database'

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
  }
}

export async function getAsideMembers(): Promise<{
  byId: Record<string, AsideMember>
  onlineIds: string[]
}> {
  const [rows, err] = await surql<SocialMemberRow>`
    SELECT id, name, handle, role, avatar, banner, online, illustrated,
           following, bio, location, joined, followers, following_count, website
    FROM user
  `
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
  const [rows, err] = await surql<AsideTopic>`
    SELECT tag, category, posts, trend FROM social_topic ORDER BY trend DESC
  `
  if (err) {
    throw err
  }
  return rows
}

export async function toggleFollowMember({
  data
}: ActionContext): Promise<void> {
  const memberId =
    typeof data.memberId === 'string' ? data.memberId : ''
  if (!memberId) {
    return
  }
  await surql`
    UPDATE type::record('user', ${memberId})
    SET following = !(following ?? false)
  `
}
