import { createView, pageUrl } from '../../../../../framework/e2e.ts'

import { expect, test } from 'bun:test'

const buttonBackgroundPattern =
  /background:\s*var\(--button-background\)/

test('the route stylesheet includes nested component styles', async () => {
  await using view = createView()

  await view.navigate(pageUrl('/database/run'))

  const stylesheets = await view.evaluate<string[]>(
    `[...document.querySelectorAll('main link[rel="stylesheet"]')].map(link => link.href)`
  )
  const responses = await Promise.all(
    stylesheets.map((stylesheet) => fetch(stylesheet))
  )
  const css = await Promise.all(
    responses.map((response) => response.text())
  )
  const contents = css.join('\n')

  expect(responses.every((response) => response.status === 200)).toBe(
    true
  )
  expect(contents).toContain('.main')
  expect(contents).toContain('.button')
  expect(contents).toMatch(buttonBackgroundPattern)
})
