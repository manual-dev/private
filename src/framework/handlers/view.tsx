import { getContext } from '../context.ts'
import { locales } from '../i18n.ts'
import { renderToString } from '../jsx.ts'

import { constants } from 'node:http2'
import { document } from 'virtual:views'

import type { ViewEntry } from '../jsx.ts'

const headOpenPattern = /<head(?:\s[^>]*)?>/i

function injectHead(html: string, head: string): string {
  return html.replace(headOpenPattern, (match) => `${match}${head}`)
}

export function viewHandler(view: ViewEntry): Response {
  const context = getContext()
  const head = renderToString(
    <>
      <meta charSet='utf-8' />
      <meta
        name='viewport'
        content='width=device-width, initial-scale=1'
      />
      {document.stylesheets.map((href) => (
        <link
          rel='stylesheet'
          href={href}
        />
      ))}
      {document.scripts.map((src) => (
        <script
          type='module'
          src={src}
        />
      ))}
    </>
  )
  const html = injectHead(
    renderToString(
      document.render({
        locale: context.locale,
        locales,
        children: (
          <>
            {view.render()}
            {view.stylesheets.map((href) => (
              <link
                rel='stylesheet'
                href={href}
              />
            ))}
            {view.scripts.map((src) => (
              <script
                type='module'
                src={src}
              />
            ))}
          </>
        )
      })
    ),
    head
  )

  context.headers.set('Vary', 'Cookie')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  return new Response(html, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
