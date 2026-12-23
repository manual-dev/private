import { acceptsZstd } from '../compression.ts'
import { getContext } from '../context.ts'
import { locales } from '../i18n.ts'
import { renderToString } from '../jsx.ts'

import { constants } from 'node:http2'
import { document } from 'virtual:views'

import type { ViewEntry } from '../jsx.ts'

const headOpenPattern = /<head(?:\s[^>]*)?>/i
const headClosePattern = /<\/head>/i
const bodyOpenPattern = /<body(?:\s[^>]*)?>/i
const minCompressBytes = 256
const textEncoder = new TextEncoder()

function injectDocumentParts(
  html: string,
  headStart: string,
  headEnd: string,
  sprite: string
): string {
  let output = html.replace(
    headOpenPattern,
    (match) => `${match}${headStart}`
  )

  if (headEnd) {
    output = output.replace(
      headClosePattern,
      (match) => `${headEnd}${match}`
    )
  }

  if (sprite) {
    output = output.replace(
      bodyOpenPattern,
      (match) => `${match}${sprite}`
    )
  }

  return output
}

function buildPreloadHeader(view: ViewEntry): string {
  const stylesheets = new Set([
    ...document.stylesheets,
    ...view.stylesheets
  ])
  const scripts = new Set([...document.scripts, ...view.scripts])

  return [
    ...[...stylesheets].map(
      (href) =>
        `<${href}>; rel=preload; as=style; crossorigin=anonymous`
    ),
    ...[...scripts].map(
      (src) => `<${src}>; rel=script; crossorigin=anonymous`
    )
  ].join(', ')
}

export function viewHandler(view: ViewEntry): Response {
  const context = getContext()
  const rendered = renderToString(
    document.render({
      locale: context.locale,
      locales,
      children: (
        <>
          {document.scripts.map((src) => (
            <script
              type='module'
              src={src}
              crossorigin='anonymous'
            />
          ))}

          {view.render()}

          {view.scripts.map((src) => (
            <script
              type='module'
              src={src}
              crossorigin='anonymous'
            />
          ))}
        </>
      )
    })
  )
  const headStart = renderToString(
    <>
      <meta charSet='utf-8' />
      {document.stylesheets.map((href) => (
        <link
          rel='stylesheet'
          href={href}
          crossorigin='anonymous'
        />
      ))}
      {view.stylesheets.map((href) => (
        <link
          rel='stylesheet'
          href={href}
          crossorigin='anonymous'
        />
      ))}
      <meta
        name='viewport'
        content='width=device-width, initial-scale=1'
      />
    </>
  )
  const headEnd = context.head?.join('') ?? ''
  const sprite = context.icons?.size
    ? `<svg id="icon-sprite" hidden aria-hidden="true">${[...context.icons.values()].join('')}</svg>`
    : ''
  const html = injectDocumentParts(
    rendered,
    headStart,
    headEnd,
    sprite
  )
  const linkHeader = buildPreloadHeader(view)

  if (linkHeader) {
    context.headers.set('Link', linkHeader)
  }

  context.headers.set('Vary', 'Cookie, Accept-Encoding')
  context.headers.set('Content-Type', 'text/html; charset=utf-8')

  let body: BodyInit = html

  if (acceptsZstd(context.request)) {
    const encoded = textEncoder.encode(html)

    if (encoded.byteLength >= minCompressBytes) {
      const compressed = Bun.zstdCompressSync(encoded, { level: 3 })

      if (compressed.byteLength < encoded.byteLength) {
        context.headers.set('Content-Encoding', 'zstd')
        body = new Uint8Array(compressed)
      }
    }
  }

  return new Response(body, {
    status: context.statusCode || constants.HTTP_STATUS_OK,
    headers: context.headers
  })
}
