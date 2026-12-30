import { getContext, getRefererPath } from '#context'
import { getSession, surql } from '#database'

const COOKIE_MAX_AGE = 31536000

export async function getOnlineMemberCount(): Promise<number> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ count: number }>]>(surql`
      SELECT count() AS count FROM user WHERE online = true GROUP ALL
    `)
    .collect()
  return Number(rows?.[0]?.count ?? 0)
}

export function toggleSocialDensity(): Response {
  const { request } = getContext()
  const cookieHeader = request.headers.get('cookie') ?? ''
  const current = cookieHeader
    ? new Bun.CookieMap(cookieHeader).get('social_density')
    : null
  const next = current === 'compact' ? 'comfortable' : 'compact'
  return new Response(null, {
    status: 303,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `social_density=${encodeURIComponent(next)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}
