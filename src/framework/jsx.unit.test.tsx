import { requests, SCREEN_COOKIE_NAME } from './context.ts'
import { renderToString, setEventManifest } from './jsx.ts'
import { Form, Head, Icon, Image } from './ui/index.ts'

import { expect, test } from 'bun:test'

import type { RequestContext } from './context.ts'
import type { ActionFunction } from './jsx.ts'

const submitItem: ActionFunction = () => {}
submitItem.__actionUrl = '/api?fn=test/submitItem'
function unregistered() {}

test('renders elements and escapes text and attributes', async () => {
  const page = (
    <p
      title='<hello>'
      class='message'
    >
      a & b
    </p>
  )

  expect(await renderToString(page)).toBe(
    '<p title="&lt;hello&gt;" class="message">a &amp; b</p>'
  )
})

test('renders fragments, nested elements, and boolean attributes', async () => {
  const page = (
    <>
      <label for='name'>name</label>
      <input disabled />
      <strong>hello</strong>
    </>
  )

  expect(await renderToString(page)).toBe(
    '<label for="name">name</label><input disabled><strong>hello</strong>'
  )
})

test('leaves regular HTML forms untouched', async () => {
  expect(
    await renderToString(
      <form action='/search'>
        <input name='q' />
      </form>
    )
  ).toBe('<form action="/search"><input name="q"></form>')

  expect(
    await renderToString(
      <Form method='get'>
        <button>go</button>
      </Form>
    )
  ).toBe('<form method="get"><button>go</button></form>')
})

test('enhances Form with registered action functions and sets one CSRF cookie per render', async () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = await requests.run(context, () =>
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

test('serializes registered formaction functions on buttons and sets CSRF cookie', async () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = await requests.run(context, () =>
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

test('compiles standalone <button action={fn} data={...}> to #__ghost sink and forbids nesting in <form>', async () => {
  const context = {
    request: new Request('https://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = await requests.run(context, () =>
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
  expect(context.headers.getSetCookie()).toHaveLength(1)

  expect(() =>
    requests.run(context, () =>
      renderToString(<button action={unregistered}>bad</button>)
    )
  ).toThrow('api.ts')

  await expect(
    requests.run(context, () =>
      renderToString(
        <form method='post'>
          <button action={submitItem}>nested</button>
        </form>
      )
    )
  ).rejects.toThrow('cannot be rendered inside a <form>')
})

test('serializes browser.ts event handlers to data-on* attributes and rejects others', async () => {
  const handleClick = (() => {}) as (() => void) & {
    __eventHandler?: string
  }
  handleClick.__eventHandler = 'Blog/handleClick'

  setEventManifest({})
  expect(
    await renderToString(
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
      await renderToString(<button onclick={handleClick}>save</button>)
    ).toBe(
      '<button data-onclick="/static/Blog/__ev_handleClick-abc123.js#handleClick">save</button>'
    )
    expect(
      await renderToString(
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

test('collects Head markup onto request context and renders nothing inline', async () => {
  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const body = await requests.run(context, () =>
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

test('renders Phosphor Icon references and deduplicates sprite symbols', async () => {
  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const html = await requests.run(context, () =>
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

test('resolves a single Image src capped by the device screen cookie and leaves static src plain', async () => {
  const key = `${'a'.repeat(64)}.png`
  const renderWithCookie = (
    cookie: string | undefined,
    render: () => unknown
  ): Promise<string> =>
    requests.run(
      {
        request: new Request('http://localhost/', {
          headers: cookie ? { cookie } : {}
        }),
        params: {},
        statusCode: 0,
        headers: new Headers()
      },
      () => renderToString(render())
    )

  const noCookie = await renderWithCookie(undefined, () => (
    <Image
      upload={key}
      width={1200}
      height={800}
      alt='photo'
    />
  ))
  const smallPhone = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=400x900`,
    () => (
      <Image
        upload={key}
        width={1200}
        height={800}
        alt='photo'
      />
    )
  )
  const largeDesktop = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=2000x1200`,
    () => (
      <Image
        upload={key}
        width={600}
        height={400}
        alt='photo'
      />
    )
  )
  const noDimensions = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=800x1400`,
    () => (
      <Image
        upload={key}
        alt='banner'
      />
    )
  )
  const heightOnly = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=1200x600`,
    () => (
      <Image
        upload={key}
        height={1200}
        alt='tall'
      />
    )
  )
  const malformed = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=bogus`,
    () => (
      <Image
        upload={key}
        alt='raw-fallback'
      />
    )
  )
  const clamped = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=9999x9999`,
    () => (
      <Image
        upload={key}
        alt='capped'
      />
    )
  )
  const nonResizable = await renderWithCookie(
    `${SCREEN_COOKIE_NAME}=400x800`,
    () => (
      <Image
        upload={`${'b'.repeat(64)}.gif`}
        alt='anim'
      />
    )
  )
  const staticImg = await renderToString(
    <Image
      src='/public/poster.svg'
      alt='poster'
    />
  )

  expect(noCookie).toBe(
    `<img src="/1200x0,jpeg,q80/${key}" width="1200" height="800" alt="photo" loading="lazy" decoding="async">`
  )
  expect(smallPhone).toBe(
    `<img src="/400x0,jpeg,q80/${key}" width="1200" height="800" alt="photo" loading="lazy" decoding="async">`
  )
  expect(largeDesktop).toBe(
    `<img src="/600x0,jpeg,q80/${key}" width="600" height="400" alt="photo" loading="lazy" decoding="async">`
  )
  expect(noDimensions).toBe(
    `<img src="/800x0,jpeg,q80/${key}" alt="banner" loading="lazy" decoding="async">`
  )
  expect(heightOnly).toBe(
    `<img src="/0x600,jpeg,q80/${key}" height="1200" alt="tall" loading="lazy" decoding="async">`
  )
  expect(malformed).toBe(
    `<img src="/uploads/${key}" alt="raw-fallback" loading="lazy" decoding="async">`
  )
  expect(clamped).toBe(
    `<img src="/2000x0,jpeg,q80/${key}" alt="capped" loading="lazy" decoding="async">`
  )
  expect(nonResizable).toBe(
    `<img src="/uploads/${'b'.repeat(64)}.gif" alt="anim" loading="lazy" decoding="async">`
  )
  expect(staticImg).toBe(
    '<img src="/public/poster.svg" alt="poster" loading="lazy" decoding="async">'
  )
})

test('renderToString resolves nested async components and preserves form guard', async () => {
  async function AsyncLeaf({ label }: { label: string }) {
    await Promise.resolve()
    return <span>{label}</span>
  }

  async function AsyncList() {
    await Promise.resolve()
    return (
      <ul>
        <li>
          <AsyncLeaf label='first' />
        </li>
        <li>
          <AsyncLeaf label='second' />
        </li>
      </ul>
    )
  }

  const html = await renderToString(
    <section>
      <AsyncList />
    </section>
  )

  expect(html).toBe(
    '<section><ul><li><span>first</span></li><li><span>second</span></li></ul></section>'
  )

  const context = {
    request: new Request('http://localhost/'),
    headers: new Headers(),
    params: {}
  } as RequestContext

  const badAction = Object.assign(() => undefined, {
    __actionUrl: '/api?fn=Test/bad'
  })

  async function AsyncButton() {
    await Promise.resolve()
    return <button action={badAction}>nested</button>
  }

  await expect(
    requests.run(context, () =>
      renderToString(
        <form method='post'>
          <AsyncButton />
        </form>
      )
    )
  ).rejects.toThrow('cannot be rendered inside a <form>')
})
