import { getContext, getRefererPath } from '#context'

const COOKIE_MAX_AGE = 31536000

export function revealSocialArrivals(): Response {
  const { request } = getContext()
  return new Response(null, {
    status: 303,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `social_arrivals=1; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}
