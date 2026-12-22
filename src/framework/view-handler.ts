import { getContext } from './context.ts'
import { locales } from './i18n.ts'
import { renderToString } from './jsx.ts'
import { getClientScript, getViewAssets } from './view-assets.ts'
import { Document } from './view-modules.ts'

import { StatusCodes } from 'http-status-codes'

export function viewHandler(): Response {
  const context = getContext()
  const { request, headers } = context
  const View = context.View!
  const viewAssets = getViewAssets(View)
  const rootAssets = getViewAssets(Document)
  const entryScript = viewAssets?.browserScript ?? getClientScript()

  if (request.method !== 'GET') {
    return new Response('Method not allowed', {
      status: StatusCodes.METHOD_NOT_ALLOWED,
      headers: { Allow: 'GET' }
    })
  }

  context.subscriptions = new Set()
  context.browserScripts = new Set(entryScript ? [entryScript] : [])
  context.pageStylesheets = new Set(
    viewAssets?.stylesheet ? [viewAssets.stylesheet] : []
  )

  const html = renderToString(
    Document({
      children: View(),
      browserScripts: [...context.browserScripts],
      rootStylesheet: rootAssets?.stylesheet,
      pageStylesheets: [...context.pageStylesheets],
      locale: context.locale,
      locales,
      liveTopics: context.subscriptions
    })
  )

  headers.set('Vary', 'Cookie')
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set(
    'Content-Security-Policy',
    Bun.env.CSP_HEADER_VALUE || "frame-ancestors 'self'"
  )

  return new Response(html, {
    status: context.statusCode || StatusCodes.OK,
    headers
  })
}
