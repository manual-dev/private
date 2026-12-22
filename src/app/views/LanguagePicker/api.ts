import { getContext } from '#context'
import { isLocale } from '#i18n'

import { StatusCodes } from 'http-status-codes'

export function setLanguage({ data }) {
  const { request } = getContext()

  if (!isLocale(data.locale)) {
    return new Response(null, { status: StatusCodes.BAD_REQUEST })
  }

  const referer = request.headers.get('referer')
  const url = referer ? URL.parse(referer) : undefined

  return new Response(null, {
    status: StatusCodes.SEE_OTHER,
    headers: {
      'Location': url ? `${url.pathname}${url.search}` : '/',
      'Set-Cookie': `dforum-locale=${data.locale}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly`
    }
  })
}
