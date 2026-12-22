import { createView, onCdp, pageUrl } from '../../../framework/e2e.ts'

import { expect, test } from 'bun:test'


test('unknown routes render the not found page', async () => {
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
        data.response.url === pageUrl('/missing')
      ) {
        documentStatus = data.response.status
      }
    }
  )

  await view.navigate(pageUrl('/missing'))

  expect(documentStatus).toBe(404)
  expect(
    await view.evaluate<string | null>(
      `document.querySelector('h1')?.textContent ?? null`
    )
  ).toBe('page not found')
})
