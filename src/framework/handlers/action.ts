import { getContext, getRefererPath } from '../context.ts'

import { constants } from 'node:http2'
import actions from 'virtual:actions'

export async function actionHandler(): Promise<Response> {
  const { request, headers } = getContext()
  const fn = new URL(request.url).searchParams.get('fn')
  const action = fn ? actions[fn] : undefined

  headers.set('Cache-Control', 'no-store')

  if (!action) {
    return new Response(null, {
      status: constants.HTTP_STATUS_NOT_FOUND,
      headers
    })
  }

  const form = await request.formData()
  const csrfToken = form.get('_dforum_csrf')

  if (typeof csrfToken !== 'string' || !Bun.CSRF.verify(csrfToken)) {
    return new Response(null, {
      status: constants.HTTP_STATUS_FORBIDDEN,
      headers
    })
  }

  const hasClientScript = form.has('_dforum_client')

  form.delete('_dforum_client')
  form.delete('_dforum_csrf')

  const result = await action({ data: form.toJSON() })

  if (result instanceof Response) {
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
