import { getContext } from './context.ts'
import { locales } from './i18n.ts'
import { getViewAssets, renderToString } from './jsx.ts'

import { StatusCodes } from 'http-status-codes'

import type { DocumentComponent, ViewComponent } from './types.ts'

export function renderView(
  Document: DocumentComponent,
  View: ViewComponent
): Response {
  const context = getContext()
  const { headers } = context
  const rootAssets = getViewAssets(Document)
  const viewAssets = getViewAssets(View)

  context.stylesheets = new Set(
    viewAssets?.stylesheet ? [viewAssets.stylesheet] : []
  )
  context.scripts = new Set(
    viewAssets?.browserScript ? [viewAssets.browserScript] : []
  )

  const rendered = renderToString(
    Document({
      children: View(),
      locale: context.locale,
      locales
    })
  )

  if (rootAssets?.stylesheet) {
    context.stylesheets.delete(rootAssets.stylesheet)
  }

  const headTags = [
    rootAssets?.stylesheet
      ? `<link rel="stylesheet" href="${rootAssets.stylesheet}">`
      : '',
    '<script type="module" src="/static/client.js"></script>'
  ].join('')
  const mainTags = [
    ...[...context.stylesheets].map(
      (href) => `<link rel="stylesheet" href="${href}">`
    ),
    ...[...context.scripts].map(
      (src) => `<script type="module" src="${src}"></script>`
    )
  ].join('')

  const html = rendered
    .replace('</head>', `${headTags}</head>`)
    .replace('</main>', `${mainTags}</main>`)

  headers.set('Vary', 'Cookie')
  headers.set('Content-Type', 'text/html; charset=utf-8')

  return new Response(html, {
    status: context.statusCode || StatusCodes.OK,
    headers
  })
}
