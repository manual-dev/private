import { getContext } from '../context.ts'
import { locales } from '../i18n.ts'
import { renderToString } from '../jsx.ts'

import { StatusCodes } from 'http-status-codes'

import type { DocumentComponent, ViewComponent } from '../jsx.ts'

export function createViewHandler(
  Document: DocumentComponent
): (View: ViewComponent) => Response {
  const rootCss = Document.__assets?.stylesheet
  const headTags = `${rootCss ? `<link rel="stylesheet" href="${rootCss}">` : ''}<script type="module" src="/static/client.js"></script>`

  return (View: ViewComponent): Response => {
    const context = getContext()
    const assets = View.__assets

    context.stylesheets = new Set(assets?.stylesheet ? [assets.stylesheet] : [])
    context.scripts = new Set(assets?.browserScript ? [assets.browserScript] : [])

    const rendered = renderToString(
      Document({ children: View(), locale: context.locale, locales })
    )

    if (rootCss) {
      context.stylesheets.delete(rootCss)
    }

    const mainTags = [
      ...[...context.stylesheets].map((href) => `<link rel="stylesheet" href="${href}">`),
      ...[...context.scripts].map((src) => `<script type="module" src="${src}"></script>`)
    ].join('')

    context.headers.set('Vary', 'Cookie')
    context.headers.set('Content-Type', 'text/html; charset=utf-8')

    return new Response(
      rendered
        .replace('</head>', `${headTags}</head>`)
        .replace('</main>', `${mainTags}</main>`),
      { status: context.statusCode || StatusCodes.OK, headers: context.headers }
    )
  }
}
