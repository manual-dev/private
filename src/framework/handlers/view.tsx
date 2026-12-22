import { getContext } from '../context.ts'
import { locales } from '../i18n.ts'
import { renderToString } from '../jsx.ts'

import { StatusCodes } from 'http-status-codes'
import { document } from 'virtual:views'

import type { DocumentEntry, ViewEntry } from '../jsx.ts'

export function viewHandler(
  view: ViewEntry,
  doc: DocumentEntry = document
): Response {
  const context = getContext()
  const html = renderToString(
    doc.render({
      locale: context.locale,
      locales,
      stylesheets: doc.stylesheets,
      scripts: doc.scripts,
      children: (
        <>
          {view.render()}
          {view.stylesheets.map((href) => (
            <link rel='stylesheet' href={href} />
          ))}
          {view.scripts.map((src) => (
            <script type='module' src={src} />
          ))}
        </>
      )
    })
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  return new Response(html, {
    status: context.statusCode || StatusCodes.OK,
    headers: context.headers
  })
}
