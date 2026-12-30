import { getContext } from '#context'
import { getSession, idStr, surql } from '#database'
import type { RecordId } from '#database'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/profile/:handle'

export async function SocialProfileView() {
  const ctx = getContext()
  const cleaned = decodeURIComponent(ctx.params.handle ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; handle: string }>]>(surql`
      SELECT id, handle FROM user
    `)
    .collect()
  const member = (rows ?? []).find((m) => {
    const id = idStr(m.id)
    return (
      id.toLowerCase() === cleaned ||
      m.handle.replace(/^@/, '').toLowerCase() === cleaned
    )
  })
  if (!member) {
    ctx.statusCode = 404
    return <SocialLayout mode='profile' />
  }
  return (
    <SocialLayout
      mode='profile'
      profileId={idStr(member.id)}
    />
  )
}

export default SocialProfileView
