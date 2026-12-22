import { getContext } from './context.ts'
import { locales } from './i18n.ts'
import { renderToString } from './jsx.ts'

import { StatusCodes } from 'http-status-codes'

import type { DocumentComponent, ViewComponent } from './types.ts'

export function createViewRenderer(
  Document: DocumentComponent
): (View: ViewComponent) => Response {
  const rootStylesheet = Document.__assets?.stylesheet
  const headTags = `${rootStylesheet ? `<link rel="stylesheet" href="${rootStylesheet}">` : ''}<script type="module" src="/static/client.js"></script>`

  return (View: ViewComponent): Response => {
    const context = getContext()
    const { headers } = context
    const viewAssets = View.__assets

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

    if (rootStylesheet) {
      context.stylesheets.delete(rootStylesheet)
    }

    const mainTags = [
      ...[...context.stylesheets].map(
        (href) => `<link rel="stylesheet" href="${href}">`
      ),
      ...[...context.scripts].map(
        (src) => `<script type="module" src="${src}"></script>`
      )
    ].join('')

    headers.set('Vary', 'Cookie')
    headers.set('Content-Type', 'text/html; charset=utf-8')

    return new Response(
      rendered
        .replace('</head>', `${headTags}</head>`)
        .replace('</main>', `${mainTags}</main>`),
      {
        status: context.statusCode || StatusCodes.OK,
        headers
      }
    )
  }
}
