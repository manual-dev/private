import {
  createView,
  onCdp,
  pageUrl,
  waitFor
} from '../../../../framework/e2e.ts'

import { expect, test } from 'bun:test'

function getRenderTime(view: Bun.WebView): Promise<string | null> {
  return view.evaluate<string | null>(
    `[...document.querySelectorAll('p')].find(p => p.textContent?.includes('this page rendered at'))?.textContent ?? null`
  )
}

test('live action morphs publisher and subscribers', async () => {
  await using publisher = createView()
  await using subscriber = createView()

  let apiRequests = 0
  let publisherSockets = 0

  await publisher.navigate('about:blank')
  await publisher.cdp('Network.enable')
  onCdp<{ request: { url: string } }>(
    publisher,
    'Network.requestWillBeSent',
    (data) => {
      if (new URL(data.request.url).pathname === '/api') {
        apiRequests += 1
      }
    }
  )
  onCdp(publisher, 'Network.webSocketCreated', () => {
    publisherSockets += 1
  })

  await publisher.navigate(pageUrl('/live'))
  await subscriber.navigate(pageUrl('/live'))

  const previousPublisherTime = await getRenderTime(publisher)
  const previousSubscriberTime = await getRenderTime(subscriber)

  await publisher.click('form[action="/api?fn=live/refresh"] button')

  await waitFor(async () => {
    const pub = await getRenderTime(publisher)
    const sub = await getRenderTime(subscriber)
    return (
      pub !== null &&
      sub !== null &&
      pub !== previousPublisherTime &&
      sub !== previousSubscriberTime
    )
  })

  expect(publisher.url).toBe(pageUrl('/live'))
  expect(apiRequests).toBe(1)
  expect(publisherSockets).toBe(1)

  const nextPublisherTime = await getRenderTime(publisher)
  await publisher.click('form[action="/api?fn=live/refresh"] button')

  await waitFor(async () => {
    const pub = await getRenderTime(publisher)
    return pub !== null && pub !== nextPublisherTime
  })

  expect(apiRequests).toBe(2)
  expect(publisherSockets).toBe(1)
})

test('live action redirects back when javascript is disabled', async () => {
  await using view = createView()
  let pageRequests = 0

  await view.navigate('about:blank')
  await view.cdp('Network.enable')
  await view.cdp('Emulation.setScriptExecutionDisabled', {
    value: true
  })

  onCdp<{ request: { method: string; url: string } }>(
    view,
    'Network.requestWillBeSent',
    (data) => {
      if (
        data.request.method === 'GET' &&
        new URL(data.request.url).pathname === '/live'
      ) {
        pageRequests += 1
      }
    }
  )

  await view.navigate(pageUrl('/live'))

  const { root } = await view.cdp<{ root: { nodeId: number } }>(
    'DOM.getDocument'
  )
  const { nodeId } = await view.cdp<{ nodeId: number }>(
    'DOM.querySelector',
    {
      nodeId: root.nodeId,
      selector: 'form[action="/api?fn=live/refresh"] button'
    }
  )
  const { model } = await view.cdp<{ model: { content: number[] } }>(
    'DOM.getBoxModel',
    { nodeId }
  )
  const x = (model.content[0] + model.content[2]) / 2
  const y = (model.content[1] + model.content[5]) / 2

  await view.click(x, y)

  await waitFor(async () => {
    if (pageRequests < 2) {
      return false
    }

    const { root: nextRoot } = await view.cdp<{
      root: { nodeId: number }
    }>('DOM.getDocument')
    const { nodeId: h1Id } = await view.cdp<{ nodeId: number }>(
      'DOM.querySelector',
      { nodeId: nextRoot.nodeId, selector: 'h1' }
    )
    if (!h1Id) {
      return false
    }

    const { outerHTML } = await view.cdp<{ outerHTML: string }>(
      'DOM.getOuterHTML',
      { nodeId: h1Id }
    )
    return outerHTML.includes('live updates')
  })

  expect(view.url).toBe(pageUrl('/live'))
  expect(pageRequests).toBe(2)
})
