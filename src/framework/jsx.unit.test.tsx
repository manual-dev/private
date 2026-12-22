import { renderToString } from './jsx.ts'

import { expect, test } from 'bun:test'

test('renders elements and escapes text and attributes', () => {
  const page = (
    <p
      title='<hello>'
      class='message'
    >
      a & b
    </p>
  )

  expect(renderToString(page)).toBe(
    '<p title="&lt;hello&gt;" class="message">a &amp; b</p>'
  )
})

test('renders fragments, nested elements, and boolean attributes', () => {
  const page = (
    <>
      <label for='name'>name</label>
      <input disabled />
      <strong>hello</strong>
    </>
  )

  expect(renderToString(page)).toBe(
    '<label for="name">name</label><input disabled><strong>hello</strong>'
  )
})
