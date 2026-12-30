import { getContext } from '#context'
import { rawId, surql } from '#database'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/profile/:handle'

export async function SocialProfileView() {
  const ctx = getContext()
  const cleaned = decodeURIComponent(ctx.params.handle ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
  const [rows, err] = await surql<{ id: string; handle: string }>`
    SELECT id, handle FROM user
  `
  if (err) {
    throw err
  }
  const member = rows.find((m) => {
    const id = rawId(m.id)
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
      profileId={rawId(member.id)}
    />
  )
}

export default SocialProfileView
