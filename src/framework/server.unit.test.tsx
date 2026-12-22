import {
  getContext,
  getRequestHost,
  getSafeRedirectLocation
} from './context.ts'
import { createRoutes } from './http.ts'

import { expect, test } from 'bun:test'

import type { DocumentComponent, ViewComponent } from './jsx.ts'

const TestDocument: DocumentComponent = ({ children, locale }) => (
  <html lang={locale}>
    <head>
      <title>test</title>
    </head>
    <body>
      <main id='main'>{children}</main>
    </body>
  </html>
)
TestDocument.__assets = { stylesheet: '/static/@Root/style.css' }

const HomeView: ViewComponent = () => <h1>welcome</h1>
HomeView.__assets = {
  stylesheet: '/static/Home/style.css',
  browserScript: '/static/Home/browser.js'
}

const NotFoundView: ViewComponent = () => {
  getContext().statusCode = 404

  return <p>page not found</p>
}

const routes = createRoutes({
  Document: TestDocument,
  routes: {
    '/': HomeView,
    '/items': HomeView,
    '/items/': HomeView,
    '/*': NotFoundView
  }
})

test('renders routed views with document and view assets', async () => {
  const response = await routes['/'](new Request('http://localhost/'))
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(response.headers.get('content-security-policy')).toBeTruthy()
  expect(response.headers.get('content-language')).toBe('en')
  expect(html).toContain('href="/static/@Root/style.css"')
  expect(html).toContain('src="/static/client.js"')
  expect(html).toContain('href="/static/Home/style.css"')
  expect(html).toContain('src="/static/Home/browser.js"')
  expect(html).toContain('<h1>welcome</h1>')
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

test('validates same-origin redirect targets using forwarded host', () => {
  const sameOrigin = new Request('http://internal/', {
    headers: {
      'x-forwarded-host': 'example.com, proxy.local',
      'referer': 'https://example.com/live?tab=1'
    }
  })
  const crossOrigin = new Request('http://example.com/', {
    headers: {
      host: 'example.com',
      referer: 'https://evil.example/phish'
    }
  })

  expect(getRequestHost(sameOrigin)).toBe('example.com')
  expect(getSafeRedirectLocation(sameOrigin)).toBe('/live?tab=1')
  expect(getSafeRedirectLocation(crossOrigin)).toBe('/')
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
        host: 'example.com',
        'sec-fetch-site': 'cross-site',
        'sec-fetch-dest': 'empty'
      }
    })
  )
  const sameOrigin = await routes['/'](
    new Request('http://example.com/', {
      headers: {
        host: 'example.com',
        origin: 'http://example.com',
        'sec-fetch-site': 'same-origin'
      }
    })
  )
  const iframeDoc = await routes['/'](
    new Request('http://example.com/', {
      headers: {
        host: 'example.com',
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
