import {
  createView,
  onCdp,
  pageUrl,
  waitFor
} from '../../../framework/e2e.ts'

import { expect, test } from 'bun:test'

test('account page renders sections and live-updates compact card preview', async () => {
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
        data.response.url === pageUrl('/account')
      ) {
        documentStatus = data.response.status
      }
    }
  )

  await view.navigate(pageUrl('/account'))

  expect(documentStatus).toBe(200)
  expect(
    await view.evaluate<string | null>(
      `document.querySelector('#ac-top-title')?.textContent ?? null`
    )
  ).toBe('Profile & card')

  await view.evaluate(
    `const input = document.querySelector('#ac-in-name'); input.value = 'Ada Lovelace'; input.dispatchEvent(new Event('input', { bubbles: true }))`
  )
  await waitFor(
    async () =>
      (await view.evaluate<string | null>(
        `document.querySelector('#ac-card-preview strong')?.textContent ?? null`
      )) === 'Ada Lovelace'
  )

  await view.click('[data-account-section="privacy"]')
  await waitFor(
    async () =>
      (await view.evaluate<boolean>(
        `!document.querySelector('#ac-sec-privacy')?.hidden`
      )) === true
  )
  expect(view.url).toContain('section=privacy')
})
