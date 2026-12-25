import {
  createView,
  onCdp,
  pageUrl,
  waitFor
} from '../../../../framework/e2e.ts'

import { expect, test } from 'bun:test'

test('home page loads assets and dispatches browser events', async () => {
  await using view = createView()
  let documentStatus: number | undefined

  await view.navigate('about:blank')
  await view.cdp('Network.enable')
  onCdp<{ type: string; response: { status: number; url: string } }>(
    view,
    'Network.responseReceived',
    (data) => {
      if (
        data.type === 'Document' &&
        data.response.url === pageUrl('/')
      ) {
        documentStatus = data.response.status
      }
    }
  )

  await view.navigate(pageUrl('/'))

  expect(documentStatus).toBe(200)
  expect(
    await view.evaluate<string | null>(
      `document.querySelector('h1')?.textContent ?? null`
    )
  ).toBe('dforums')

  const scriptUrl = await view.evaluate<string | null>(
    `document.querySelector('main script[type="module"]')?.getAttribute('src') ?? null`
  )
  expect(scriptUrl).toContain('/static/')

  const script = await fetch(pageUrl(scriptUrl!))
  expect(script.status).toBe(200)
  expect(script.headers.get('content-type')).toContain(
    'text/javascript'
  )
  expect(script.headers.get('etag')).toBeTruthy()

  await view.click('#party')
  await waitFor(async () => {
    const value = await view.evaluate<string | null>(
      `document.documentElement.getAttribute('data-party')`
    )
    return value === 'ready'
  })

  await view.click('#text')
  await view.type('# markdown works')
  await waitFor(async () => {
    const text = await view.evaluate<string | null>(
      `document.querySelector('#preview h1')?.textContent ?? null`
    )
    return text === 'markdown works'
  })

  const stylesheets = await view.evaluate<string[]>(
    `[...document.querySelectorAll('link[rel="stylesheet"]')].map(link => link.href).filter(href => href.includes('/static/'))`
  )
  expect(stylesheets).toHaveLength(2)

  for (const href of stylesheets) {
    expect(new URL(href).pathname).toContain('/static/')
    const stylesheet = await fetch(href)
    expect(stylesheet.status).toBe(200)
    expect(stylesheet.headers.get('etag')).toBeTruthy()
  }

  const contents = await Promise.all(
    stylesheets.map(async (href) => (await fetch(href)).text())
  )
  expect(contents.some((content) => content.includes('.title'))).toBe(
    true
  )
})
