import { getContext } from './context.ts'
import { getApiFunction } from './jsx.ts'

import { StatusCodes } from 'http-status-codes'

function getSafeRedirectLocation(request: Request): string {
  const referer = request.headers.get('referer')
  const url = referer ? URL.parse(referer) : undefined
  const host =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')

  if (!url || url.host !== host) {
    return '/'
  }

  return `${url.pathname}${url.search}`
}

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
  const { params, request, headers } = getContext()

  headers.set('Cache-Control', 'no-store')

  const apiFunction = params.fn && getApiFunction(params.fn)

  if (!apiFunction) {
    return new Response('Method not found', {
      status: StatusCodes.NOT_FOUND,
      headers: { 'Cache-Control': 'no-store' }
    })
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { 'Allow': 'POST', 'Cache-Control': 'no-store' }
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
