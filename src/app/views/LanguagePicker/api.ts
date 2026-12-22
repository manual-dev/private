import { getContext, getRefererPath } from '#context'
import { isLocale } from '#i18n'

import { StatusCodes } from 'http-status-codes'

export function setLanguage({ data }) {
  const { request } = getContext()

  if (!isLocale(data.locale)) {
    return new Response(null, { status: StatusCodes.BAD_REQUEST })
  }

  return new Response(null, {
    status: StatusCodes.SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `dforum-locale=${data.locale}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly`
    }
  })
}
