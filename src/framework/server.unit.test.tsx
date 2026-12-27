import { ensureCaddy } from './caddy.ts'
import { ensureCentrifugo } from './centrifugo.ts'
import {
  getContext,
  getRefererPath,
  getRequestHost,
  publish,
  setBootId,
  setPublisher,
  subscribe
} from './context.ts'
import {
  ensureImageproxy,
  getCachedImageSize,
  purgeImageproxyCache,
  roundImageSize
} from './imageproxy.ts'
import { Head } from './ui/Head.tsx'

import { expect, mock, test } from 'bun:test'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'


import type { ViewEntry } from './jsx.ts'

function writeImageproxyCacheEntry(
  cacheDir: string,
  cacheKey: string,
  body = cacheKey
): string {
  const hash = new Bun.CryptoHasher('md5').update(cacheKey).digest('hex')
  const filePath = path.join(
    cacheDir,
    hash.slice(0, 2),
    hash.slice(2, 4),
    hash
  )
  const raw = `HTTP/1.1 200 OK\r\nContent-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`

  mkdirSync(path.dirname(filePath), { recursive: true })
  writeFileSync(filePath, raw)

  return filePath
}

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

const itemDetailView: ViewEntry = {
  render: () => {
    const id = getContext().params.id ?? 'missing'

    return <h1>item:{id}</h1>
  },
  stylesheets: [],
  scripts: []
}

const mockViews = {
  '/': homeView,
  '/custom': customHeadView,
  '/items': homeView,
  '/items/': homeView,
  '/items/:id': itemDetailView,
  '/*': notFoundView
}

await mock.module('virtual:views', () => ({
  clientScripts: ['/static/client.js'],
  views: mockViews
}))

const { createRoutes } = await import('./http.ts')
const routes = createRoutes({ views: mockViews })

test('forwards dynamic route params into request context', async () => {
  const req = Object.assign(
    new Request('http://localhost/items/mk-1'),
    { params: { id: 'mk-1' } }
  )
  const response = await routes['/items/:id'](req)
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(html).toContain('<h1>item:mk-1</h1>')
})

test('renders routed views with document and view assets', async () => {
  const response = await routes['/'](new Request('http://localhost/'))
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(response.headers.get('content-security-policy')).toBeNull()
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

test('emits X-Preload JSON header and omits view stylesheet links on App-Navigation requests', async () => {
  const response = await routes['/'](
    new Request('http://localhost/', {
      headers: { 'App-Navigation': '1' }
    })
  )
  const html = await response.text()

  expect(response.headers.get('x-preload')).toBe(
    JSON.stringify(['/static/Home/style.css'])
  )
  expect(html).not.toContain('href="/static/Home/style.css"')
  expect(html).not.toContain('id="view-styles"')
})

test('inlines built CSS bundle into initial SSR response and omits it on App-Navigation', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const testDir = path.join(rootDir, 'dist', 'static', '__ssr_inline_test')
  const cssFile = path.join(testDir, 'bundle-abc12345.css')
  const cssHref = '/static/__ssr_inline_test/bundle-abc12345.css'
  const view: ViewEntry = {
    render: () => <p>styled</p>,
    stylesheets: [cssHref],
    scripts: []
  }

  try {
    mkdirSync(testDir, { recursive: true })
    writeFileSync(cssFile, '.ssr_inline{color:rebeccapurple}')

    const testRoutes = createRoutes({ views: { '/inline': view } })
    const initial = await testRoutes['/inline'](
      new Request('http://localhost/inline')
    )
    const initialHtml = await initial.text()

    expect(initialHtml).toContain(
      '<style id="view-styles">.ssr_inline{color:rebeccapurple}</style>'
    )
    expect(initialHtml).not.toContain(`href="${cssHref}"`)

    const nav = await testRoutes['/inline'](
      new Request('http://localhost/inline', {
        headers: { 'App-Navigation': '1' }
      })
    )
    const navHtml = await nav.text()

    expect(nav.headers.get('x-preload')).toBe(
      JSON.stringify([cssHref])
    )
    expect(navHtml).not.toContain('id="view-styles"')
    expect(navHtml).not.toContain(`href="${cssHref}"`)
  } finally {
    rmSync(testDir, { recursive: true, force: true })
  }
})

test('inlines built client script below body content on initial SSR and omits it on App-Navigation', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const testDir = path.join(rootDir, 'dist', 'static', '__ssr_js_test')
  const jsFile = path.join(testDir, 'client-abc12345.js')
  const jsHref = '/static/__ssr_js_test/client-abc12345.js'
  const view: ViewEntry = {
    render: () => <main>app body</main>,
    stylesheets: [],
    scripts: [jsHref]
  }

  try {
    mkdirSync(testDir, { recursive: true })
    writeFileSync(jsFile, 'window.__ok=true;')

    const testRoutes = createRoutes({ views: { '/inline-js': view } })
    const initial = await testRoutes['/inline-js'](
      new Request('http://localhost/inline-js')
    )
    const initialHtml = await initial.text()
    const bodyIndex = initialHtml.indexOf('<main>app body</main>')
    const scriptIndex = initialHtml.indexOf('id="client-script"')

    expect(bodyIndex).toBeGreaterThan(-1)
    expect(scriptIndex).toBeGreaterThan(bodyIndex)
    expect(initialHtml).toContain('data-morph-ignore')
    expect(initialHtml).toContain('window.__ok=true;')
    expect(initialHtml).not.toContain(`src="${jsHref}"`)

    const nav = await testRoutes['/inline-js'](
      new Request('http://localhost/inline-js', {
        headers: { 'App-Navigation': '1' }
      })
    )
    const navHtml = await nav.text()

    expect(navHtml).not.toContain('id="client-script"')
    expect(navHtml).not.toContain(`src="${jsHref}"`)
  } finally {
    rmSync(testDir, { recursive: true, force: true })
  }
})

test('renders icon sprite below main body content on initial SSR and omits it on App-Navigation', async () => {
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
  expect(html).toContain('data-morph-ignore')

  const navResponse = await spriteRoutes['/sprite'](
    new Request('http://localhost/sprite', {
      headers: { 'App-Navigation': '1' }
    })
  )
  const navHtml = await navResponse.text()

  expect(navHtml).not.toContain('id="icon-sprite"')
})

test('emits X-Icons header on App-Navigation and inlines per-route sprite on initial SSR', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const testDir = path.join(rootDir, 'dist', 'static', '__ssr_sprite_test')
  const spriteFile = path.join(testDir, 'sprite-abc12345.svg')
  const spriteHref = '/static/__ssr_sprite_test/sprite-abc12345.svg'
  const view: ViewEntry = {
    render: () => <main>icon page</main>,
    stylesheets: [],
    scripts: [],
    sprite: spriteHref
  }

  try {
    mkdirSync(testDir, { recursive: true })
    writeFileSync(
      spriteFile,
      '<svg id="icon-sprite" hidden aria-hidden="true" data-morph-ignore><symbol id="ph-star"></symbol></svg>'
    )

    const testRoutes = createRoutes({ views: { '/icons': view } })
    const initialHtml = await (
      await testRoutes['/icons'](new Request('http://localhost/icons'))
    ).text()

    expect(initialHtml).toContain('<symbol id="ph-star"></symbol>')

    const navRes = await testRoutes['/icons'](
      new Request('http://localhost/icons', {
        headers: { 'App-Navigation': '1' }
      })
    )
    const navHtml = await navRes.text()

    expect(navRes.headers.get('x-icons')).toBe(spriteHref)
    expect(navHtml).not.toContain('id="icon-sprite"')
  } finally {
    rmSync(testDir, { recursive: true, force: true })
  }
})

test('always emits a single hidden #__ghost form before </body>', async () => {
  const html = await (
    await routes['/'](new Request('http://localhost/'))
  ).text()

  expect(html).toContain(
    '<form id="__ghost" method="post" hidden></form>'
  )
  expect(html.indexOf('id="__ghost"')).toBeLessThan(
    html.indexOf('</body>')
  )
})

test('emits x-subscriptions meta tag when views call subscribe()', async () => {
  const subView: ViewEntry = {
    render: () => {
      subscribe('alpha')
      subscribe('forum/topic/42')
      subscribe('alpha')

      return <main>live</main>
    },
    stylesheets: [],
    scripts: []
  }
  const subRoutes = createRoutes({ views: { '/sub': subView } })
  const withSubs = await (
    await subRoutes['/sub'](new Request('http://localhost/sub'))
  ).text()
  const withoutSubs = await (
    await routes['/'](new Request('http://localhost/'))
  ).text()

  expect(withSubs).toContain(
    '<meta name="x-subscriptions" content="alpha forum/topic/42">'
  )
  expect(withoutSubs).not.toContain('name="x-subscriptions"')
  expect(() => subscribe('has space')).toThrow()
  expect(() => publish('has space')).toThrow()
})

test('emits x-boot meta tag when boot ID is configured and delegates publish()', async () => {
  const published: Array<{ channel: string; data: unknown }> = []

  setBootId('boot-test-123')
  setPublisher((channel, data) => {
    published.push({ channel, data })
  })

  try {
    const html = await (
      await routes['/'](new Request('http://localhost/'))
    ).text()

    expect(html).toContain('<meta name="x-boot" content="boot-test-123">')
    publish('  chat/thread/9  ')
    publish('   ')
    expect(published).toEqual([
      { channel: 'chat/thread/9', data: undefined }
    ])
  } finally {
    setBootId(undefined)
    setPublisher(undefined)
  }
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

  const themeIndex = head.indexOf(
    '<style id="theme-stylesheet" data-href="/public/themes/espresso.css">'
  )
  const viewCssIndex = head.indexOf('href="/static/Custom/style.css"')

  expect(themeIndex).toBeGreaterThan(-1)
  expect(viewCssIndex).toBeGreaterThan(themeIndex)
  expect(head).toContain('--bg:')
})

test('renders the catch-all view with status set through context', async () => {
  const response = await routes['/*'](
    new Request('http://localhost/missing')
  )

  expect(response.status).toBe(404)
  expect(await response.text()).toContain('page not found')
})

test('enforces HTTP methods and delegates CSP to Caddy', async () => {
  const postHome = await routes['/'](
    new Request('http://localhost/', { method: 'POST' })
  )
  const getApi = await routes['/api'](
    new Request('http://localhost/api')
  )

  expect(postHome.status).toBe(405)
  expect(postHome.headers.get('allow')).toBe('GET')
  expect(postHome.headers.get('content-security-policy')).toBeNull()
  expect(getApi.status).toBe(405)
  expect(getApi.headers.get('allow')).toBe('POST')
  expect(getApi.headers.get('content-security-policy')).toBeNull()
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

test('returns the local pinned Caddy, imageproxy, and Centrifugo binary paths', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const caddy = await ensureCaddy(rootDir)
  const imageproxy = await ensureImageproxy(rootDir)
  const centrifugo = await ensureCentrifugo(rootDir)

  expect(caddy).toBe(path.resolve(rootDir, 'bin/caddy'))
  expect(existsSync(caddy)).toBe(true)
  expect(imageproxy).toBe(path.resolve(rootDir, 'bin/imageproxy'))
  expect(existsSync(imageproxy)).toBe(true)
  expect(centrifugo).toBe(path.resolve(rootDir, 'bin/centrifugo'))
  expect(existsSync(centrifugo)).toBe(true)
})

test('uses a standalone Caddyfile backed by shared env vars with no fallback ports', async () => {
  const rootDir = path.resolve(import.meta.dir, '../..')
  const caddyfile = await Bun.file(
    path.join(rootDir, 'Caddyfile')
  ).text()

  expect(caddyfile).toContain('persist_config off')
  expect(caddyfile).toContain(':{$PORT} {')
  expect(caddyfile).toContain('reverse_proxy {$APP_UPSTREAM}')
  expect(caddyfile).toContain('reverse_proxy {$IMAGEPROXY_UPSTREAM}')
  expect(caddyfile).toContain('handle /tusd* {')
  expect(caddyfile).toContain('reverse_proxy {$TUSD_UPSTREAM}')
  expect(caddyfile).toContain('handle /_ws {')
  expect(caddyfile).toContain('rewrite * /connection/websocket')
  expect(caddyfile).toContain('reverse_proxy {$CENTRIFUGO_UPSTREAM}')
  expect(caddyfile).not.toContain('/api/publish')
  expect(caddyfile).toContain('(round_dim)')
  expect(caddyfile).toContain('@imageproxy {')
  expect(caddyfile).toContain(
    'rewrite * /{img_w}x{img_h}{img_fit},jpeg,q{img_q}/{re.imageproxy.4}'
  )
  expect(caddyfile).not.toContain('rewrite * /{re.upload_var')
  expect(caddyfile).toContain('root * "{$STATIC_DIR}"')
  expect(caddyfile).toContain('root * "{$PUBLIC_DIR}"')
  expect(caddyfile).toContain('root * "{$UPLOADS_DIR}"')
  expect(caddyfile).not.toContain('3001')
  expect(caddyfile).not.toContain(':3000')
})

test('rounds dynamic image sizes to nearest 100 and purges cached imageproxy variants', () => {
  expect(roundImageSize(0)).toBe(0)
  expect(roundImageSize(-50)).toBe(0)
  expect(roundImageSize(Number.NaN)).toBe(0)
  expect(roundImageSize(1)).toBe(100)
  expect(roundImageSize(149)).toBe(100)
  expect(roundImageSize(150)).toBe(200)
  expect(roundImageSize(430)).toBe(400)
  expect(roundImageSize(1950)).toBe(2000)
  expect(roundImageSize(3500)).toBe(2000)

  const rootDir = path.resolve(import.meta.dir, '../..')
  const cacheDir = path.join(rootDir, 'data', '__imageproxy_purge_test')
  const baseUrl = 'http://127.0.0.1:3000/uploads/'
  const key = `${'a'.repeat(64)}.jpg`
  const otherKey = `${'b'.repeat(64)}.jpg`

  try {
    const original = writeImageproxyCacheEntry(
      cacheDir,
      `${baseUrl}${key}`
    )
    const resized = writeImageproxyCacheEntry(
      cacheDir,
      `${baseUrl}${key}#400x0,jpeg,q80`,
      'x'.repeat(512)
    )
    const fitted = writeImageproxyCacheEntry(
      cacheDir,
      `${baseUrl}${key}#400x300,fit,jpeg,q60`
    )
    const unrelated = writeImageproxyCacheEntry(
      cacheDir,
      `${baseUrl}${otherKey}#400x0,jpeg,q80`
    )

    expect(
      getCachedImageSize(cacheDir, baseUrl, key, '400x0,jpeg,q80')
    ).toBe(512)
    expect(
      getCachedImageSize(cacheDir, baseUrl, key, '800x0,jpeg,q80')
    ).toBeUndefined()
    expect(purgeImageproxyCache(cacheDir, baseUrl, key)).toBe(3)
    expect(existsSync(original)).toBe(false)
    expect(existsSync(resized)).toBe(false)
    expect(existsSync(fitted)).toBe(false)
    expect(existsSync(unrelated)).toBe(true)
  } finally {
    rmSync(cacheDir, { recursive: true, force: true })
  }
})
