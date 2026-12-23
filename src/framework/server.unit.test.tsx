import {
  getContext,
  getRefererPath,
  getRequestHost
} from './context.ts'
import { staticHandler } from './handlers/static.ts'

import { expect, mock, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { DocumentEntry, ViewEntry } from './jsx.ts'

const testDocument: DocumentEntry = {
  render: ({ children, locale }) => (
    <html lang={locale}>
      <head>
        <title>test</title>
      </head>
      <body>
        <main id='main'>{children}</main>
      </body>
    </html>
  ),
  stylesheets: ['/static/@Root/style.css'],
  scripts: ['/static/client.js']
}

const homeView: ViewEntry = {
  render: () => <h1>welcome</h1>,
  stylesheets: ['/static/Home/style.css'],
  scripts: ['/static/Home/browser.js']
}

const notFoundView: ViewEntry = {
  render: () => {
    getContext().statusCode = 404

    return <p>page not found</p>
  },
  stylesheets: [],
  scripts: []
}

const mockViews = {
  '/': homeView,
  '/items': homeView,
  '/items/': homeView,
  '/*': notFoundView
}

await mock.module('virtual:views', () => ({
  document: testDocument,
  views: mockViews
}))

const { createRoutes } = await import('./http.ts')
const routes = createRoutes({ views: mockViews })

test('renders routed views with document and view assets', async () => {
  const response = await routes['/'](new Request('http://localhost/'))
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(response.headers.get('content-security-policy')).toBeTruthy()
  expect(response.headers.get('content-language')).toBe('en')
  const head = html.slice(
    html.indexOf('<head>'),
    html.indexOf('</head>')
  )
  const body = html.slice(html.indexOf('<body>'))

  expect(head).toContain('<meta charSet="utf-8">')
  expect(head).toContain(
    '<meta name="viewport" content="width=device-width, initial-scale=1">'
  )
  expect(head).toContain('href="/static/@Root/style.css"')
  expect(head).toContain('src="/static/client.js"')
  expect(body).not.toContain('href="/static/@Root/style.css"')
  expect(body).not.toContain('src="/static/client.js"')
  expect(html).toContain('href="/static/Home/style.css"')
  expect(html).toContain('src="/static/Home/browser.js"')
  expect(html).toContain('<h1>welcome</h1>')
  expect(response.headers.get('link')).toBe(
    '</static/@Root/style.css>; rel=preload; as=style; crossorigin=anonymous, </static/Home/style.css>; rel=preload; as=style; crossorigin=anonymous, </static/client.js>; rel=script; crossorigin=anonymous, </static/Home/browser.js>; rel=script; crossorigin=anonymous'
  )
  expect(routes['/items/']).toBe(routes['/items'])
})

test('renders the catch-all view with status set through context', async () => {
  const response = await routes['/*'](
    new Request('http://localhost/missing')
  )

  expect(response.status).toBe(404)
  expect(await response.text()).toContain('page not found')
})

test('enforces HTTP methods and CSP on routes', async () => {
  const postHome = await routes['/'](
    new Request('http://localhost/', { method: 'POST' })
  )
  const getApi = await routes['/api'](
    new Request('http://localhost/api')
  )

  expect(postHome.status).toBe(405)
  expect(postHome.headers.get('allow')).toBe('GET')
  expect(postHome.headers.get('content-security-policy')).toBeTruthy()
  expect(getApi.status).toBe(405)
  expect(getApi.headers.get('allow')).toBe('POST')
  expect(getApi.headers.get('content-security-policy')).toBeTruthy()
})

test('extracts pathname and search from referer with / fallback', () => {
  const withReferer = new Request('http://internal/', {
    headers: {
      'x-forwarded-host': 'example.com, proxy.local',
      'referer': 'https://example.com/live?tab=1'
    }
  })
  const withoutReferer = new Request('http://example.com/')

  expect(getRequestHost(withReferer)).toBe('example.com')
  expect(getRefererPath(withReferer)).toBe('/live?tab=1')
  expect(getRefererPath(withoutReferer)).toBe('/')
})

test('rejects cross-site and cross-origin requests at the top', async () => {
  const crossOriginPost = await routes['/api'](
    new Request('http://example.com/api', {
      method: 'POST',
      headers: { host: 'example.com', origin: 'https://evil.example' }
    })
  )
  const crossSiteFetch = await routes['/'](
    new Request('http://example.com/', {
      headers: {
        'host': 'example.com',
        'sec-fetch-site': 'cross-site',
        'sec-fetch-dest': 'empty'
      }
    })
  )
  const sameOrigin = await routes['/'](
    new Request('http://example.com/', {
      headers: {
        'host': 'example.com',
        'origin': 'http://example.com',
        'sec-fetch-site': 'same-origin'
      }
    })
  )
  const iframeDoc = await routes['/'](
    new Request('http://example.com/', {
      headers: {
        'host': 'example.com',
        'sec-fetch-site': 'cross-site',
        'sec-fetch-dest': 'iframe'
      }
    })
  )

  expect(crossOriginPost.status).toBe(403)
  expect(crossSiteFetch.status).toBe(403)
  expect(sameOrigin.status).toBe(200)
  expect(iframeDoc.status).toBe(200)
})

test('imports any /public/ path as its URL string', async () => {
  const asset = await import('/public/files/report.customext')

  expect(asset.default).toBe('/public/files/report.customext')
})

test('serves precompressed .zst assets when accepted and falls back otherwise', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'static-zst-test-'))

  try {
    const css =
      'body { color: rebeccapurple; font-family: sans-serif; }'.repeat(
        10
      )
    const cssPath = path.join(dir, 'app.css')

    writeFileSync(cssPath, css)
    writeFileSync(
      `${cssPath}.zst`,
      await Bun.zstdCompress(Buffer.from(css), { level: 19 })
    )

    const withZstd = await staticHandler(
      new Request('http://localhost/static/app.css', {
        headers: { 'accept-encoding': 'gzip, deflate, br, zstd' }
      }),
      dir,
      '/static/'
    )
    const withoutZstd = await staticHandler(
      new Request('http://localhost/static/app.css', {
        headers: { 'accept-encoding': 'gzip, deflate' }
      }),
      dir,
      '/static/'
    )
    const disabledZstd = await staticHandler(
      new Request('http://localhost/static/app.css', {
        headers: { 'accept-encoding': 'zstd;q=0, gzip' }
      }),
      dir,
      '/static/'
    )

    expect(withZstd.status).toBe(200)
    expect(withZstd.headers.get('content-encoding')).toBe('zstd')
    expect(withZstd.headers.get('vary')).toBe('Accept-Encoding')
    expect(withZstd.headers.get('content-type')).toContain('text/css')
    expect(
      new TextDecoder().decode(
        Bun.zstdDecompressSync(
          new Uint8Array(await withZstd.arrayBuffer())
        )
      )
    ).toBe(css)

    expect(withoutZstd.headers.get('content-encoding')).toBeNull()
    expect(withoutZstd.headers.get('vary')).toBe('Accept-Encoding')
    expect(withoutZstd.headers.get('content-type')).toContain(
      'text/css'
    )
    expect(await withoutZstd.text()).toBe(css)

    expect(disabledZstd.headers.get('content-encoding')).toBeNull()
    expect(disabledZstd.headers.get('vary')).toBe('Accept-Encoding')
    expect(await disabledZstd.text()).toBe(css)
    expect(withoutZstd.headers.get('cache-control')).toBeNull()

    const hashedPath = path.join(dir, 'app-abc12345.css')

    writeFileSync(hashedPath, css)

    const hashed = await staticHandler(
      new Request('http://localhost/static/app-abc12345.css'),
      dir,
      '/static/'
    )
    const etag = hashed.headers.get('etag')

    expect(hashed.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable'
    )
    expect(etag).toBeTruthy()

    const notModified = await staticHandler(
      new Request('http://localhost/static/app-abc12345.css', {
        headers: { 'if-none-match': etag! }
      }),
      dir,
      '/static/'
    )

    expect(notModified.status).toBe(304)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('compresses view HTML with zstd when accepted and falls back otherwise', async () => {
  const compressed = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'accept-encoding': 'gzip, br, zstd' }
    })
  )
  const plain = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'accept-encoding': 'gzip, deflate' }
    })
  )
  const disabled = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'accept-encoding': 'zstd;q=0, gzip' }
    })
  )
  const plainHtml = await plain.text()

  expect(compressed.headers.get('content-encoding')).toBe('zstd')
  expect(compressed.headers.get('vary')).toBe(
    'Cookie, Accept-Encoding'
  )
  expect(compressed.headers.get('content-type')).toContain(
    'text/html'
  )
  expect(
    new TextDecoder().decode(
      Bun.zstdDecompressSync(
        new Uint8Array(await compressed.arrayBuffer())
      )
    )
  ).toBe(plainHtml)

  expect(plain.headers.get('content-encoding')).toBeNull()
  expect(plain.headers.get('vary')).toBe('Cookie, Accept-Encoding')
  expect(disabled.headers.get('content-encoding')).toBeNull()
  expect(await disabled.text()).toBe(plainHtml)
})
