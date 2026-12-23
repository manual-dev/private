import { getContext, getRefererPath } from '#context'
import {
  THEME_COOKIE,
  THEME_FAVS_COOKIE,
  THEME_GLOW_COOKIE,
  isThemeId,
  readThemePreferences
} from './themes.ts'

import { constants } from 'node:http2'

import type { ActionContext } from '../../../framework/jsx.ts'

const COOKIE_MAX_AGE = 31536000

function cookieHeader(name: string, value: string): string {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
}

function redirectBack(
  request: Request,
  name: string,
  value: string
): Response {
  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': cookieHeader(name, value)
    }
  })
}

export function setTheme({ data }: ActionContext): Response {
  const { request } = getContext()

  if (!isThemeId(data.theme)) {
    return new Response(null, {
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  return redirectBack(request, THEME_COOKIE, data.theme)
}

export function toggleFavorite({ data }: ActionContext): Response {
  const { request } = getContext()

  if (!isThemeId(data.theme)) {
    return new Response(null, {
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  const { favorites } = readThemePreferences(
    request.headers.get('cookie') ?? ''
  )
  const ids = favorites.map((t) => t.id)
  const next = ids.includes(data.theme)
    ? ids.filter((id) => id !== data.theme)
    : [...ids, data.theme]

  return redirectBack(request, THEME_FAVS_COOKIE, next.join(','))
}

export function setGlow({ data }: ActionContext): Response {
  const { request } = getContext()

  return redirectBack(
    request,
    THEME_GLOW_COOKIE,
    data.glow === 'true' ? 'true' : 'false'
  )
}
