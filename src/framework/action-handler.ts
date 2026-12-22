import { getAction } from './actions.ts'
import { getContext, getSafeRedirectLocation } from './context.ts'

import { StatusCodes } from 'http-status-codes'

async function readForm(
  request: Request
): Promise<FormData | Response> {
  try {
    return await request.formData()
  } catch (error) {
    if (error instanceof TypeError) {
      return new Response('Invalid form data.', {
        status: StatusCodes.BAD_REQUEST,
        headers: { 'Cache-Control': 'no-store' }
      })
    }

    throw error
  }
}

export async function actionHandler(): Promise<Response> {
  const { request, headers } = getContext()
  const fn = new URL(request.url).searchParams.get('fn')
  const apiFunction = fn ? getAction(fn) : undefined

  headers.set('Cache-Control', 'no-store')

  if (!apiFunction) {
    return new Response('Method not found', {
      status: StatusCodes.NOT_FOUND,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  const form = await readForm(request)

  if (form instanceof Response) {
    return form
  }

  const csrfToken = form.get('_dforum_csrf')

  if (typeof csrfToken !== 'string' || !Bun.CSRF.verify(csrfToken)) {
    return new Response('Invalid form token.', {
      status: StatusCodes.FORBIDDEN,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  const hasClientScript = form.has('_dforum_client')

  form.delete('_dforum_client')
  form.delete('_dforum_csrf')

  const result = await apiFunction({ data: form.toJSON() })

  if (result instanceof Response) {
    return result
  }

  if (result === undefined) {
    if (hasClientScript) {
      return new Response(null, {
        status: StatusCodes.NO_CONTENT,
        headers
      })
    }

    headers.set('Location', getSafeRedirectLocation(request))

    return new Response(null, {
      status: StatusCodes.SEE_OTHER,
      headers
    })
  }

  return Response.json(result, {
    status: StatusCodes.OK,
    headers
  })
}
