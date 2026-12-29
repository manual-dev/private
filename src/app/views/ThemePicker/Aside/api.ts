import { getContext, getRefererPath } from '#context'

import { constants } from 'node:http2'

import type { ActionContext } from '../../../../framework/jsx.ts'

const THEME_GLOW_COOKIE = 'dforum-glow'
const COOKIE_MAX_AGE = 31536000

export function setGlow({ data }: ActionContext): Response {
  const { request } = getContext()
  const value = data.glow === 'true' ? 'true' : 'false'

  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${THEME_GLOW_COOKIE}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}
