import { ensureCaddy } from './caddy.ts'
import {
  getContext,
  getRefererPath,
  getRequestHost
} from './context.ts'

import { expect, mock, test } from 'bun:test'
import { existsSync } from 'node:fs'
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
    '</static/@Root/style.css>; rel=preload; as=style; crossorigin=anonymous, </static/Home/style.css>; rel=preload; as=style; crossorigin=anonymous, </static/client.js>; rel=modulepreload; crossorigin=anonymous, </static/Home/browser.js>; rel=modulepreload; crossorigin=anonymous'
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

test('delegates response compression to Caddy and varies views on Cookie', async () => {
  const response = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'accept-encoding': 'gzip, br, zstd' }
    })
  )

  expect(response.headers.get('content-encoding')).toBeNull()
  expect(response.headers.get('vary')).toBe('Cookie')
  expect(response.headers.get('content-type')).toContain('text/html')
})

test('returns the local pinned Caddy binary path', () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const binary = ensureCaddy(rootDir)

  expect(binary).toBe(path.resolve(rootDir, 'bin/caddy'))
  expect(existsSync(binary)).toBe(true)
})

test('uses a standalone Caddyfile backed by shared env vars with no fallback ports', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const caddyfile = await Bun.file(
    path.join(rootDir, 'Caddyfile')
  ).text()

  expect(caddyfile).toContain('persist_config off')
  expect(caddyfile).toContain(':{$PORT} {')
  expect(caddyfile).toContain('reverse_proxy {$APP_UPSTREAM}')
  expect(caddyfile).toContain('root * "{$STATIC_DIR}"')
  expect(caddyfile).toContain('root * "{$PUBLIC_DIR}"')
  expect(caddyfile).toContain('root * "{$UPLOADS_DIR}"')
  expect(caddyfile).not.toContain('3001')
  expect(caddyfile).not.toContain(':3000')
})
