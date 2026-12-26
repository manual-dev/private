import {
  getContext,
  getRefererPath,
  readCsrfCookie,
  setCsrfCookie
} from '../context.ts'

import { constants } from 'node:http2'
import actions from 'virtual:actions'

export async function actionHandler(): Promise<Response> {
  const context = getContext()
  const { request, headers } = context
  const fn = new URL(request.url).searchParams.get('fn')
  const action = fn ? actions[fn] : undefined

  headers.set('Cache-Control', 'no-store')

  if (!action) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND,
      headers
    })
  }

  const csrfToken = readCsrfCookie(request)

  if (!csrfToken || !Bun.CSRF.verify(csrfToken)) {
    return new Response(null, {
      status: constants.HTTP_STATUS_FORBIDDEN,
      headers
    })
  }

  setCsrfCookie(context)

  let form: FormData

  try {
    form = await request.formData()
  } catch {
    return new Response(null, {
      status: constants.HTTP_STATUS_BAD_REQUEST,
      headers
    })
  }

  const rawData = form.get('__data')
  let data: Record<string, unknown>

  if (typeof rawData === 'string') {
    try {
      const parsed: unknown = JSON.parse(rawData)

      if (
        parsed === null ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed)
      ) {
        return new Response(null, {
          status: constants.HTTP_STATUS_BAD_REQUEST,
          headers
        })
      }

      data = parsed as Record<string, unknown>
    } catch {
      return new Response(null, {
        status: constants.HTTP_STATUS_BAD_REQUEST,
        headers
      })
    }
  } else {
    data = form.toJSON()
  }

  const isAppNav = request.headers.get('app-navigation') === '1'
  const result = await action({ data })

  if (result instanceof Response) {
    if (!result.headers.has('cache-control')) {
      result.headers.set('Cache-Control', 'no-store')
    }

    for (const cookie of headers.getSetCookie()) {
      result.headers.append('Set-Cookie', cookie)
    }

    return result
  }

  if (result !== undefined) {
    return Response.json(result, {
      status: constants.HTTP_STATUS_OK,
      headers
    })
  }

  if (!isAppNav) {
    headers.set('Location', getRefererPath(request))
  }

  return new Response(null, {
    status: isAppNav
      ? constants.HTTP_STATUS_NO_CONTENT
      : constants.HTTP_STATUS_SEE_OTHER,
    headers
  })
}
