import { requests } from './context.ts'
import { renderToString, setEventManifest } from './jsx.ts'
import { Form, Head, Icon, Image } from './ui/index.ts'

import { expect, test } from 'bun:test'

import type { RequestContext } from './context.ts'
import type { ActionFunction } from './jsx.ts'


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
      <Form method='get'>
        <button>go</button>
      </Form>
    )
  ).toBe('<form method="get"><button>go</button></form>')
})

test('enhances Form with registered action functions and sets one CSRF cookie per render', () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = requests.run(context, () =>
    renderToString(
      <>
        <Form action={submitItem}>
          <button>first</button>
        </Form>
        <Form
          action={submitItem}
          class='second'
        >
          <button>second</button>
        </Form>
      </>
    )
  )

  expect(html).toContain('action="/api?fn=test/submitItem"')
  expect(html).toContain('method="post"')
  expect(html).not.toContain('_dforum_client')
  expect(html).not.toContain('_dforum_csrf')

  const cookies = context.headers.getSetCookie()

  expect(cookies).toHaveLength(1)
  expect(cookies[0]).toContain(
    `_dforum_csrf=${encodeURIComponent(context.csrfToken!)}`
  )
  expect(cookies[0]).toContain('SameSite=Strict')
  expect(cookies[0]).toContain('HttpOnly')
  expect(cookies[0]).toContain('Secure')
})

test('throws when a Form action function is not registered', () => {
  expect(() =>
    renderToString(<Form action={unregistered} />)
  ).toThrow('api.ts')
})

test('serializes registered formaction functions on buttons and sets CSRF cookie', () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = requests.run(context, () =>
    renderToString(
      <form method='post'>
        <button
          type='submit'
          name='id'
          value='p1'
          formaction={submitItem}
        >
          like
        </button>
      </form>
    )
  )

  expect(html).toContain('formaction="/api?fn=test/submitItem"')
  expect(html).toContain('formmethod="post"')
  expect(context.headers.getSetCookie()).toHaveLength(1)
  expect(() =>
    renderToString(
      <button
        type='submit'
        formaction={unregistered}
      >
        bad
      </button>
    )
  ).toThrow('api.ts')
})

test('compiles standalone <button action={fn} data={...}> to #__ghost sink and forbids nesting in <form>', () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = requests.run(context, () =>
    renderToString(
      <button
        action={submitItem}
        data={{ id: 'p1', count: 2 }}
      >
        like
      </button>
    )
  )

  expect(html).toContain('type="submit"')
  expect(html).toContain('form="__ghost"')
  expect(html).toContain('formaction="/api?fn=test/submitItem"')
  expect(html).toContain('name="__data"')
  expect(html).toContain(
    `value="${Bun.escapeHTML(JSON.stringify({ id: 'p1', count: 2 }))}"`
  )
  expect(context.hasGhostForm).toBe(true)
  expect(context.headers.getSetCookie()).toHaveLength(1)

  expect(() =>
    requests.run(context, () =>
      renderToString(<button action={unregistered}>bad</button>)
    )
  ).toThrow('api.ts')

  expect(() =>
    requests.run(context, () =>
      renderToString(
        <form method='post'>
          <button action={submitItem}>nested</button>
        </form>
      )
    )
  ).toThrow('cannot be rendered inside a <form>')
})

test('serializes browser.ts event handlers to data-on* attributes and rejects others', () => {
  const handleClick = (() => {}) as (() => void) & {
    __eventHandler?: string
  }
  handleClick.__eventHandler = 'Blog/handleClick'

  setEventManifest({})
  expect(
    renderToString(
      <button
        onclick={handleClick}
        oninput={false}
      >
        save
      </button>
    )
  ).toBe('<button data-onclick="Blog/handleClick">save</button>')

  setEventManifest({
    'Blog/handleClick': '/static/Blog/__ev_handleClick-abc123.js'
  })
  try {
    expect(
      renderToString(<button onclick={handleClick}>save</button>)
    ).toBe(
      '<button data-onclick="/static/Blog/__ev_handleClick-abc123.js#handleClick">save</button>'
    )
    expect(
      renderToString(
        <button data-onclick='Blog/handleClick'>save</button>
      )
    ).toBe(
      '<button data-onclick="/static/Blog/__ev_handleClick-abc123.js#handleClick">save</button>'
    )
  } finally {
    setEventManifest({})
  }

  expect(() =>
    renderToString(<button onclick={unregistered}>bad</button>)
  ).toThrow('browser.ts')
  expect(() =>
    renderToString(<button onclick='alert(1)'>bad</button>)
  ).toThrow('browser.ts')
  expect(() =>
    renderToString(<button onClick={() => {}}>bad</button>)
  ).toThrow('browser.ts')
})

test('collects Head markup onto request context and renders nothing inline', () => {
  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const body = requests.run(context, () =>
    renderToString(
      <>
        <Head>
          <meta
            name='description'
            content='hello'
          />
        </Head>
        <p>content</p>
      </>
    )
  )

  expect(body).toBe('<p>content</p>')
  expect(context.headString).toBe(
    '<title>dforum</title><link rel="icon" type="image/svg+xml" href="/public/favicon.svg"><meta name="description" content="hello">'
  )
})

test('renders Phosphor Icon references and deduplicates sprite symbols', () => {
  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = requests.run(context, () =>
    renderToString(
      <>
        <Icon name='house' />
        <Icon
          name='house'
          size={16}
        />
        <Icon
          name='house'
          weight='duotone'
          label='Home'
        />
      </>
    )
  )

  expect(html).toContain('<use href="#ph-house"></use>')
  expect(html).toContain('<use href="#ph-house-duotone"></use>')
  expect(html).toContain('aria-label="Home"')
  expect(context.icons?.size).toBe(2)
})

test('renders responsive srcset for Image upload keys and plain img for static src', () => {
  const key = `${'a'.repeat(64)}.png`
  const uploaded = renderToString(
    <Image
      upload={key}
      width={600}
      height={400}
      alt='photo'
      sizes='50vw'
    />
  )
  const staticImg = renderToString(
    <Image
      src='/public/poster.svg'
      alt='poster'
    />
  )

  expect(uploaded).toContain(`/uploads/${key}/128.webp 128w`)
  expect(uploaded).toContain(`/uploads/${key}/480.webp 480w`)
  expect(uploaded).toContain('sizes="50vw"')
  expect(uploaded).toContain('loading="lazy"')
  expect(staticImg).toBe(
    '<img src="/public/poster.svg" alt="poster" loading="lazy" decoding="async">'
  )
})
