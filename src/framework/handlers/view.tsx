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
      head={context.head}
      sprite={sprite}
    >
      {rawHtml(body)}
    </Document>
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  return new Response(html, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
