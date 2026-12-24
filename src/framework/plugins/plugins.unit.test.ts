import { attachActionUrls, buildActionsModule } from './actions.ts'
import { buildClientAssets } from './assets.ts'
import { createCssPlugin } from './css.ts'
import { buildEventStubs } from './events.ts'
import { loadMigrations, runMigrations } from './migrations.ts'
import { buildViewsModule } from './views.ts'

import { Database } from 'bun:sqlite'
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
    mkdirSync(path.join(root, '@Root'), { recursive: true })
    mkdirSync(path.join(root, 'Items'), { recursive: true })
    mkdirSync(path.join(root, 'Button'), { recursive: true })
    writeFileSync(
      path.join(root, '@Root', 'index.tsx'),
      'export default ({ children }) => children\n'
    )
    writeFileSync(path.join(root, '@Root', 'style.css'), 'body {}')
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
      'export const document = { render: Document, stylesheets: ["/static/@Root/style.css"], scripts: ["/static/client.js"] }'
    )
    expect(code).toContain(
      '"/items": { render: V0, stylesheets: ["/static/Items/style.css"], scripts: ["/static/Items/browser.js"] }'
    )
    expect(code).toContain(
      '"/items/": { render: V0, stylesheets: ["/static/Items/style.css"], scripts: ["/static/Items/browser.js"] }'
    )

    const hashedCode = await buildViewsModule(root, {
      '/static/@Root/style.css': '/static/@Root/style-aaa11111.css',
      '/static/client.js': '/static/client-bbb22222.js',
      '/static/Items/style.css': '/static/Items/style-ccc33333.css',
      '/static/Items/browser.js': '/static/Items/browser-eee55555.js'
    })

    expect(hashedCode).toContain(
      'export const document = { render: Document, stylesheets: ["/static/@Root/style-aaa11111.css"], scripts: ["/static/client-bbb22222.js"] }'
    )
    expect(hashedCode).toContain(
      '"/items": { render: V0, stylesheets: ["/static/Items/style-ccc33333.css"], scripts: ["/static/Items/browser-eee55555.js"] }'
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

test('runs sequential SQL migrations during preload and rejects gaps', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'migrations-test-'))
  const dbFile = path.join(root, 'app.sqlite')

  try {
    expect(await loadMigrations(path.join(root, 'missing'))).toEqual(
      []
    )

    writeFileSync(
      path.join(root, '001-init.sql'),
      'CREATE TABLE items (id INTEGER PRIMARY KEY);'
    )
    writeFileSync(
      path.join(root, '002-users.sql'),
      'INSERT INTO items (id) VALUES (1);'
    )

    await runMigrations({ file: dbFile, migrationsDir: root })
    await runMigrations({ file: dbFile, migrationsDir: root })

    const db = new Database(dbFile, { readonly: true })

    try {
      expect(
        db.query('SELECT COUNT(*) AS count FROM items').get()
      ).toEqual({ count: 1 })
      expect(db.query('PRAGMA user_version').get()).toEqual({
        user_version: 2
      })
    } finally {
      db.close()
    }

    writeFileSync(path.join(root, '004-gap.sql'), 'SELECT 4;')

    await expect(
      runMigrations({ file: dbFile, migrationsDir: root })
    ).rejects.toThrow(
      'Expected migration 003-*.sql, found 004-gap.sql.'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('scopes view CSS as modules with matching hashes and single stylesheet emission', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'css-modules-test-'))
  const viewsDir = path.join(root, 'views')
  const staticDir = path.join(root, 'dist', 'static')

  try {
    mkdirSync(path.join(viewsDir, '@Root'), { recursive: true })
    mkdirSync(path.join(viewsDir, 'Card'), { recursive: true })
    mkdirSync(path.join(root, 'outside'), { recursive: true })
    writeFileSync(
      path.join(viewsDir, '@Root', 'index.tsx'),
      'export default ({ children }) => children\n'
    )
    writeFileSync(
      path.join(viewsDir, '@Root', 'style.css'),
      ':root { color-scheme: light; }\n'
    )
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
