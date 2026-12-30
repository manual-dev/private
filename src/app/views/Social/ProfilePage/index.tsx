import { getContext } from '#context'
import { sql } from '#database'

import { SocialLayout } from '../layout.tsx'

export const route = '/social/profile/:handle'

export async function SocialProfileView() {
  const ctx = getContext()
  const cleaned = decodeURIComponent(ctx.params.handle ?? '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
  const [rows, err] = await sql<{ id: string; handle: string }>`
    SELECT id, handle FROM users
  `
  if (err) {
    throw err
  }
  const member = rows.find(
    (m) =>
      m.id.toLowerCase() === cleaned ||
      m.handle.replace(/^@/, '').toLowerCase() === cleaned
  )
  if (!member) {
    ctx.statusCode = 404
    return <SocialLayout mode='profile' />
  }
  return (
    <SocialLayout
      mode='profile'
      profileId={member.id}
    />
  )
}

export default SocialProfileView
