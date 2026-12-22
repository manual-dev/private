import { createView, pageUrl } from '../../../framework/e2e.ts'

import { expect, test } from 'bun:test'


test('document loads the app-wide stylesheet', async () => {
  await using view = createView()

  await view.navigate(pageUrl('/'))

  const colorScheme = await view.evaluate<string>(
    `getComputedStyle(document.documentElement).colorScheme`
  )
  expect(colorScheme).toBe('light')
})
