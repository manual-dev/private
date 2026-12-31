import { getContext } from '#context'
import { getOrm, idStr } from '#db'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/profile/:handle'

export async function SocialProfileView() {
  const ctx = getContext()
  const cleaned = decodeURIComponent(ctx.params.handle ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
  const db = await getOrm()
  const rows = await db
    .select('user')
    .return((u) => ({ id: u.id, handle: u.handle }))
  const member = rows.find((m) => {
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
