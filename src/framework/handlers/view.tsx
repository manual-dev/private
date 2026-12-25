import { getContext } from '../context.ts'
import { rawHtml, renderToString } from '../jsx.ts'
import { Document } from '../ui/Document.tsx'

import { constants } from 'node:http2'
import { clientScripts } from 'virtual:views'

import type { ViewEntry } from '../jsx.ts'

export function viewHandler(view: ViewEntry): Response {
  const context = getContext()
  const body = renderToString(view.render())
  const sprite = context.icons?.size
    ? `<svg id="icon-sprite" hidden aria-hidden="true">${[...context.icons.values()].join('')}</svg>`
    : ''
  const html = renderToString(
    <Document
      locale={context.locale}
      stylesheets={view.stylesheets}
      scripts={[...clientScripts, ...view.scripts]}
      headString={context.headString}
      sprite={sprite}
    >
      {rawHtml(body)}
    </Document>
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  if (
    context.request.headers.get('app-navigation') === '1' &&
    view.stylesheets.length > 0
  ) {
    context.headers.set('X-Preload', JSON.stringify(view.stylesheets))
  }

  return new Response(html, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
