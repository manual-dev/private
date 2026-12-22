import { requests } from './context.ts'
import { renderToString } from './jsx.ts'

import { expect, test } from 'bun:test'

import type { RequestContext } from './context.ts'
import type { ActionFunction } from './jsx.ts'

const csrfInputPattern = /name="_dforum_csrf" value="([^"]+)"/gu

const submitItem: ActionFunction = () => {}
submitItem.__actionUrl = '/api?fn=test/submitItem'
function unregistered() {}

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

test('leaves regular HTML forms untouched', () => {
  expect(
    renderToString(
      <form action='/search'>
        <input name='q' />
      </form>
    )
  ).toBe('<form action="/search"><input name="q"></form>')

  expect(
    renderToString(
      <form method='get'>
        <button>go</button>
      </form>
    )
  ).toBe('<form method="get"><button>go</button></form>')
})

test('enhances forms with registered action functions and reuses one CSRF token per render', () => {

  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = requests.run(context, () =>
    renderToString(
      <>
        <form action={submitItem}>
          <button>first</button>
        </form>
        <form
          action={submitItem}
          class='second'
        >
          <button>second</button>
        </form>
      </>
    )
  )

  expect(html).toContain('action="/api?fn=test/submitItem"')
  expect(html).toContain('method="post"')
  expect(html).toContain(
    '<input type="hidden" name="_dforum_client" value="1" disabled>'
  )

  const tokens = [...html.matchAll(csrfInputPattern)].map(
    (match) => match[1]
  )

  expect(tokens).toHaveLength(2)
  expect(tokens[0]).toBe(context.csrfToken)
  expect(tokens[1]).toBe(context.csrfToken)
})

test('throws when a form action function is not registered', () => {
  expect(() => renderToString(<form action={unregistered} />)).toThrow(
    'api.ts'
  )
})
