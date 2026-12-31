import { getContext, getRefererPath } from '#context'
import { count, getOrm } from '#db'

const COOKIE_MAX_AGE = 31536000

export async function getOnlineMemberCount(): Promise<number> {
  const db = await getOrm()
  const [row] = await db
    .select('user')
    .where((u) => u.online.eq(true))
    .groupAll()
    .return((u) => ({ count: count(u.id) }))
  return Number(row?.count ?? 0)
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
