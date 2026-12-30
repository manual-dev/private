import { attachActionUrls, buildActionsModule } from './actions.ts'
import { buildClientAssets } from './assets.ts'
import { createCssPlugin } from './css.ts'
import { buildEventStubs } from './events.ts'
import { buildViewsModule } from './views.ts'
import {
  applySchema,
  bootstrapDatabase,
  isDatabaseSeeded
} from '../bootstrap.ts'
import * as database from '../database.ts'
import { startSurreal } from '../surreal.ts'

import { expect, test } from 'bun:test'
import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

test('attaches __actionUrl and builds virtual:actions with duplicate detection', async () => {
  const transformed = attachActionUrls(
    'export type Input = { name: string }\nexport function save() {}\nexport async function remove() {}\nexport default function ignored() {}',
    'forum/thread'
  )

  expect(transformed).toContain(
    'save.__actionUrl = "/api?fn=forum/thread/save"'
  )
  expect(transformed).toContain(
    'remove.__actionUrl = "/api?fn=forum/thread/remove"'
  )
  expect(transformed).not.toContain('forum/thread/default')
  expect(transformed).not.toContain('forum/thread/Input')

  const root = mkdtempSync(path.join(tmpdir(), 'actions-test-'))

  try {
    mkdirSync(path.join(root, 'Live'), { recursive: true })
    writeFileSync(
      path.join(root, 'Live', 'index.tsx'),
      "export const route = '/live'\n"
    )
    writeFileSync(
      path.join(root, 'Live', 'api.ts'),
      'export function refresh() {}\n'
    )

    const code = await buildActionsModule(root)

    expect(code).toContain('"live/refresh": a0')

    mkdirSync(path.join(root, 'Forum', 'OP', 'Poll'), {
      recursive: true
    })
    writeFileSync(
      path.join(root, 'Forum', 'OP', 'Poll', 'api.ts'),
      'export function vote() {}\n'
    )
    mkdirSync(path.join(root, 'Chat', 'Poll'), { recursive: true })
    writeFileSync(
      path.join(root, 'Chat', 'Poll', 'api.ts'),
      'export function vote() {}\n'
    )

    const nestedCode = await buildActionsModule(root)

    expect(nestedCode).toContain('"Forum/OP/Poll/vote":')
    expect(nestedCode).toContain('"Chat/Poll/vote":')

    mkdirSync(path.join(root, 'Dup'), { recursive: true })
    writeFileSync(
      path.join(root, 'Dup', 'index.tsx'),
      "export const route = '/live/'\n"
    )
    writeFileSync(
      path.join(root, 'Dup', 'api.ts'),
      'export function refresh() {}\n'
    )

    await expect(buildActionsModule(root)).rejects.toThrow(
      'Duplicate action "live/refresh"'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('stubs browser.ts exports with __eventHandler tags for server rendering', () => {
  const stubs = buildEventStubs(
    'export type Mode = "dark"\nwindow.addEventListener("load", () => {})\nexport function toggle(event: Event) {}\nexport default function ignored() {}',
    'ThemePicker'
  )

  expect(stubs).toContain('export function toggle()')
  expect(stubs).toContain(
    'toggle.__eventHandler = "ThemePicker/toggle"'
  )
  expect(stubs).not.toContain('window.addEventListener')
  expect(stubs).not.toContain('Mode')
  expect(stubs).not.toContain('ignored')
})

test('builds virtual:views with static assets, trailing-slash aliases, and duplicate detection', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'views-test-'))

  try {
    mkdirSync(path.join(root, 'Items'), { recursive: true })
    mkdirSync(path.join(root, 'Button'), { recursive: true })
    writeFileSync(
      path.join(root, 'Button', 'index.tsx'),
      'export default () => <button />\n'
    )
    writeFileSync(path.join(root, 'Button', 'style.css'), 'button {}')
    writeFileSync(
      path.join(root, 'Items', 'index.tsx'),
      "import Button from '../Button/index.tsx'\nexport const route = '/items'\nexport default () => <Button />\n"
    )
    writeFileSync(path.join(root, 'Items', 'style.css'), '.items {}')
    writeFileSync(
      path.join(root, 'Items', 'browser.ts'),
      'console.log(1)'
    )

    const code = await buildViewsModule(root)

    expect(code).toContain(
      'export const clientScripts = ["/static/client.js"]'
    )
    expect(code).toContain(
      '"/items": { render: V0, stylesheets: ["/static/Items/style.css"], scripts: ["/static/Items/browser.js"] }'
    )
    expect(code).toContain(
      '"/items/": { render: V0, stylesheets: ["/static/Items/style.css"], scripts: ["/static/Items/browser.js"] }'
    )

    const hashedCode = await buildViewsModule(root, {
      '/static/client.js': '/static/client-bbb22222.js',
      '/static/Items/style.css': '/static/Items/style-ccc33333.css',
      '/static/Items/browser.js': '/static/Items/browser-ddd44444.js'
    })

    expect(hashedCode).toContain(
      'export const clientScripts = ["/static/client-bbb22222.js"]'
    )
    expect(hashedCode).toContain(
      '"/items": { render: V0, stylesheets: ["/static/Items/style-ccc33333.css"], scripts: ["/static/Items/browser-ddd44444.js"] }'
    )

    mkdirSync(path.join(root, 'Dup'), { recursive: true })
    writeFileSync(
      path.join(root, 'Dup', 'index.tsx'),
      "export const route = '/items/'\n"
    )

    await expect(buildViewsModule(root)).rejects.toThrow(
      'Duplicate route "/items/"'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

async function withTempSurreal(
  run: (url: string) => Promise<void>
): Promise<void> {
  const probe = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch: () => new Response()
  })
  const port = probe.port

  void probe.stop(true)

  const url = `http://127.0.0.1:${port}`
  const dataDir = mkdtempSync(path.join(tmpdir(), 'surreal-test-'))
  const rootDir = path.resolve(import.meta.dir, '../../..')
  const prevUrl = Bun.env.SURREAL_URL
  const proc = await startSurreal(rootDir, { url, dataDir })

  Bun.env.SURREAL_URL = url

  try {
    await run(url)
  } finally {
    if (prevUrl === undefined) {
      delete Bun.env.SURREAL_URL
    } else {
      Bun.env.SURREAL_URL = prevUrl
    }

    await database.closeSurreal()
    proc?.kill()
    await proc?.exited
    rmSync(dataDir, { recursive: true, force: true })
  }
}

test('bootstraps SurrealDB schema and colocated seeds idempotently', async () => {
  await withTempSurreal(async () => {
    await applySchema()
    expect(await isDatabaseSeeded()).toBe(false)

    await bootstrapDatabase()
    expect(await isDatabaseSeeded()).toBe(true)

    const [firstUsers, firstErr] = await database.asRoot(() =>
      database.surql<{ id: string }>`SELECT id FROM user`
    )

    expect(firstErr).toBeNull()
    expect((firstUsers ?? []).length).toBeGreaterThanOrEqual(4)

    await bootstrapDatabase()

    const [secondUsers, secondErr] = await database.asRoot(() =>
      database.surql<{ id: string }>`SELECT id FROM user`
    )

    expect(secondErr).toBeNull()
    expect(secondUsers).toEqual(firstUsers)

    const [token, signInErr] = await database.surrealSignIn({
      email: 'elena@community.local',
      password: 'community123'
    })

    expect(signInErr).toBeNull()
    expect(typeof token).toBe('string')

    const [me, meErr] = await database.withSurrealAuth(
      { token: token! },
      () =>
        database.surqlOne<{ id: string; email: string }>`
          SELECT id, email FROM $auth
        `
    )

    expect(meErr).toBeNull()
    expect(database.rawId(me?.id)).toBe('elena')
    expect(me?.email).toBe('elena@community.local')
  })
})

test('handles RecordRef parameters, graph relations, validation errors, and unreachable SurrealDB', async () => {
  expect(database.rawId(database.recordId('user', 'alice-1'))).toBe(
    'alice-1'
  )
  expect(() => database.recordId('user; DROP', 'a')).toThrow(
    'Invalid SurrealDB table name'
  )

  await withTempSurreal(async () => {
    await applySchema()

    const userRec = database.recordId('user', 'tester-1')
    const pageRec = database.recordId('wiki_page', 'guide-1')

    await database.asRoot(async () => {
      const [, createUserErr] = await database.surql`
        CREATE ${userRec} CONTENT {
          email: ${'tester@example.com'},
          name: ${'Tester'},
          handle: ${'@tester'},
          status: ${'active'},
          is_admin: ${false}
        }
      `

      expect(createUserErr).toBeNull()

      const [, createPageErr] = await database.surql`
        CREATE ${pageRec} CONTENT {
          title: ${'Initial Guide'},
          author: ${userRec}
        }
      `

      expect(createPageErr).toBeNull()

      const [, updateErr] = await database.surql`
        UPDATE ${pageRec} SET title = ${'Updated Guide'}
      `

      expect(updateErr).toBeNull()

      const [page, readErr] = await database.surqlOne<{
        id: string
        title: string
        author: string
      }>`SELECT id, title, author FROM ${pageRec}`

      expect(readErr).toBeNull()
      expect(page?.title).toBe('Updated Guide')
      expect(database.rawId(page?.author)).toBe('tester-1')

      const [, relateErr] = await database.surql`
        RELATE ${userRec}->bookmarked->${pageRec}
      `

      expect(relateErr).toBeNull()

      const [edge, edgeErr] = await database.surqlOne<{ id: string }>`
        SELECT id FROM bookmarked WHERE in = ${userRec} AND out = ${pageRec} LIMIT 1
      `

      expect(edgeErr).toBeNull()
      expect(edge?.id).toBeTruthy()

      const [, deleteErr] = await database.surql`
        DELETE bookmarked WHERE in = ${userRec} AND out = ${pageRec}
      `

      expect(deleteErr).toBeNull()

      const [badParamData, badParamErr] = await database.surql`
        RETURN ${Number.NaN}
      `

      expect(badParamData).toBeNull()
      expect(badParamErr).toBeInstanceOf(TypeError)
    })
  })

  const prevUrl = Bun.env.SURREAL_URL

  Bun.env.SURREAL_URL = 'http://127.0.0.1:1'

  try {
    const [data, err] = await database.surql`RETURN 1`

    expect(data).toBeNull()
    expect(err).toBeInstanceOf(Error)
  } finally {
    if (prevUrl === undefined) {
      delete Bun.env.SURREAL_URL
    } else {
      Bun.env.SURREAL_URL = prevUrl
    }
  }
})

test('scopes view CSS as modules with matching hashes and single stylesheet emission', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'css-modules-test-'))
  const viewsDir = path.join(root, 'views')
  const staticDir = path.join(root, 'dist', 'static')

  try {
    mkdirSync(path.join(viewsDir, 'Card'), { recursive: true })
    mkdirSync(path.join(root, 'outside'), { recursive: true })
    writeFileSync(
      path.join(viewsDir, 'Card', 'index.tsx'),
      "export const route = '/card'\nexport default () => null\n"
    )
    const cardCss =
      '.root { display: grid; .title { font-weight: 700; &:hover { color: red; } } }\n'

    writeFileSync(path.join(viewsDir, 'Card', 'style.css'), cardCss)
    writeFileSync(
      path.join(viewsDir, 'Card', 'browser.ts'),
      'import * as css from "./style.css"\nexport function getClass() { return css.title }\n'
    )
    writeFileSync(
      path.join(root, 'outside', 'theme.css'),
      '.plain { color: black; }\n'
    )

    await Bun.plugin(createCssPlugin(viewsDir))
    const runtimeMod = await import(
      path.join(viewsDir, 'Card', 'style.css')
    )
    const manifest = await buildClientAssets(viewsDir, staticDir)
    const cssUrl = manifest['/static/Card/style.css']
    const jsUrl = manifest['/static/Card/browser.js']

    expect(cssUrl).toMatch(/^\/static\/Card\/bundle-[a-z0-9]+\.css$/)
    expect(jsUrl).toMatch(/^\/static\/Card\/bundle-[a-z0-9]+\.js$/)
    expect(manifest['Card/getClass']).toBeUndefined()

    const cssOut = await Bun.file(
      path.join(root, 'dist', cssUrl)
    ).text()
    const jsOut = await Bun.file(
      path.join(root, 'dist', jsUrl)
    ).text()

    expect(runtimeMod.root).toMatch(/^root_[A-Za-z0-9_-]+$/)
    expect(runtimeMod.title).toMatch(/^title_[A-Za-z0-9_-]+$/)
    expect(cssOut).toContain(`.${runtimeMod.root}`)
    expect(cssOut).toContain(`.${runtimeMod.title}:hover`)
    expect(jsOut).toContain(runtimeMod.title)

    const emittedCardCss = [
      ...new Bun.Glob('Card/*.css').scanSync(staticDir)
    ]

    expect(emittedCardCss).toHaveLength(1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
