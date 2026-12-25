import { ensureCaddy } from './caddy.ts'
import {
  getContext,
  getRefererPath,
  getRequestHost
} from './context.ts'

import { expect, mock, test } from 'bun:test'
import { existsSync } from 'node:fs'
import path from 'node:path'

import { Head } from './ui/Head.tsx'

import type { ViewEntry } from './jsx.ts'

const homeView: ViewEntry = {
  render: () => <h1>welcome</h1>,
  stylesheets: ['/static/Home/style.css'],
  scripts: []
}

const customHeadView: ViewEntry = {
  render: () => (
    <>
      <Head>
        <title>custom page</title>
        <link
          rel='icon'
          href='/public/custom.svg'
        />
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href='/public/themes/espresso.css'
        />
        <meta
          name='description'
          content='custom description'
        />
      </Head>
      <h1>custom</h1>
    </>
  ),
  stylesheets: ['/static/Custom/style.css'],
  scripts: []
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
  '/custom': customHeadView,
  '/items': homeView,
  '/items/': homeView,
  '/*': notFoundView
}

await mock.module('virtual:views', () => ({
  clientScripts: ['/static/client.js'],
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

  expect(html.startsWith('<!doctype html>')).toBe(true)
  expect(head).toContain('<meta charSet="utf-8">')
  expect(head).toContain(
    '<meta name="viewport" content="width=device-width, initial-scale=1">'
  )
  expect(head).toContain('<title>dforum</title>')
  expect(head).toContain(
    '<link rel="icon" type="image/svg+xml" href="/public/favicon.svg">'
  )
  expect(head).toContain(
    'html.is-loading,html.is-loading *{cursor:progress !important}'
  )
  expect(head).toContain('pointer-events:none')
  expect(head).toContain('href="/static/Home/style.css"')
  expect(head).toContain('src="/static/client.js"')
  expect(head).not.toContain('browser.js')
  expect(body).not.toContain('src="/static/client.js"')
  expect(body).toContain('<h1>welcome</h1>')
  expect(response.headers.get('link')).toBeNull()
  expect(response.headers.get('x-preload')).toBeNull()
  expect(routes['/items/']).toBe(routes['/items'])
})

test('emits X-Preload JSON header with route stylesheets on App-Navigation requests', async () => {
  const response = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'App-Navigation': '1' }
    })
  )

  expect(response.headers.get('x-preload')).toBe(
    JSON.stringify(['/static/Home/style.css'])
  )
})

test('renders icon sprite below main body content', async () => {
  const spriteView: ViewEntry = {
    render: () => {
      ;(getContext().icons ??= new Map()).set(
        'ph-test',
        '<symbol id="ph-test"></symbol>'
      )

      return <main>body content</main>
    },
    stylesheets: [],
    scripts: []
  }
  const spriteRoutes = createRoutes({ views: { '/sprite': spriteView } })
  const response = await spriteRoutes['/sprite'](
    new Request('http://localhost/sprite')
  )
  const html = await response.text()
  const contentIndex = html.indexOf('<main>body content</main>')
  const spriteIndex = html.indexOf('<svg id="icon-sprite"')

  expect(contentIndex).toBeGreaterThan(-1)
  expect(spriteIndex).toBeGreaterThan(contentIndex)
})

test('overrides default Document title/favicon and hoists Head stylesheets before view CSS', async () => {
  const response = await routes['/custom'](
    new Request('http://localhost/custom')
  )
  const html = await response.text()
  const head = html.slice(
    html.indexOf('<head>'),
    html.indexOf('</head>')
  )

  expect(head).toContain('<title>custom page</title>')
  expect(head).not.toContain('<title>dforum</title>')
  expect(head).toContain('href="/public/custom.svg"')
  expect(head).not.toContain('href="/public/favicon.svg"')
  expect(head).toContain(
    '<meta name="description" content="custom description">'
  )

  const themeIndex = head.indexOf('href="/public/themes/espresso.css"')
  const viewCssIndex = head.indexOf('href="/static/Custom/style.css"')

  expect(themeIndex).toBeGreaterThan(-1)
  expect(viewCssIndex).toBeGreaterThan(themeIndex)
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
