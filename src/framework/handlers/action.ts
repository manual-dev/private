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

  const form = await request.formData()
  const hasClientScript = form.has('_dforum_client')

  form.delete('_dforum_client')

  const result = await action({ data: form.toJSON() })

  if (result instanceof Response) {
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

  if (!hasClientScript) {
    headers.set('Location', getRefererPath(request))
  }

  return new Response(null, {
    status: hasClientScript
      ? constants.HTTP_STATUS_NO_CONTENT
      : constants.HTTP_STATUS_SEE_OTHER,
    headers
  })
}
