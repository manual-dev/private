import { getAction } from './actions.ts'
import {
  getRequestHost,
  getSafeRedirectLocation
} from './context.ts'
import { runRequest } from './http.ts'
import { createRoutes } from './router.ts'

import { expect, test } from 'bun:test'

const routes = createRoutes(runRequest)

test('renders the home view with favicon and autoloaded assets', async () => {
  const response = await routes['/'](new Request('http://localhost/'))
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(response.headers.get('content-security-policy')).toBeTruthy()
  expect(html).toContain('href="/public/favicon.svg"')
  expect(html).toContain('href="/static/@Root/style.css"')
  expect(html).toContain('src="/static/client.js"')
  expect(html).toContain('href="/static/Home/style.css"')
  expect(html).toContain('src="/static/Home/browser.js"')
  expect(typeof getAction('live/refresh')).toBe('function')
})

test('renders the not found view for unmatched paths', async () => {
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

test('imports any /public/ path as its URL string', async () => {
  const favicon = await import('/public/favicon.svg')
  const arbitrary = await import('/public/files/report.customext')

  expect(favicon.default).toBe('/public/favicon.svg')
  expect(arbitrary.default).toBe('/public/files/report.customext')
})
