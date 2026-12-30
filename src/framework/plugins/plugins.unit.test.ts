import { attachActionUrls, buildActionsModule } from './actions.ts'
import { buildClientAssets } from './assets.ts'
import { createCssPlugin } from './css.ts'
import { buildEventStubs } from './events.ts'
import { loadMigrations, runMigrations } from './migrations.ts'
import { buildViewsModule } from './views.ts'
import * as database from '../database.ts'
import { startRqlite } from '../rqlite.ts'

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

async function withTempRqlite(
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
  const dataDir = mkdtempSync(path.join(tmpdir(), 'rqlite-test-'))
  const rootDir = path.resolve(import.meta.dir, '../../..')
  const prevUrl = Bun.env.RQLITE_URL
  const proc = await startRqlite(rootDir, { url, dataDir })

  Bun.env.RQLITE_URL = url

  try {
    await run(url)
  } finally {
    if (prevUrl === undefined) {
      delete Bun.env.RQLITE_URL
    } else {
      Bun.env.RQLITE_URL = prevUrl
    }

    proc?.kill()
    await proc?.exited
    rmSync(dataDir, { recursive: true, force: true })
  }
}

test('runs sequential SQL migrations against rqlite and rejects gaps', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'migrations-test-'))

  try {
    expect(await loadMigrations(path.join(root, 'missing'))).toEqual(
      []
    )

    writeFileSync(
      path.join(root, '001-init.sql'),
      'CREATE TABLE items (id INTEGER PRIMARY KEY, active INTEGER NOT NULL) STRICT;'
    )
    writeFileSync(
      path.join(root, '002-seed.sql'),
      'INSERT INTO items (id, active) VALUES (1, 1);'
    )

    await withTempRqlite(async (url) => {
      await runMigrations({ url, migrationsDir: root })
      await runMigrations({ url, migrationsDir: root })

      const [countRows, countErr] = await database.sql<{
        count: number
      }>`
        SELECT COUNT(*) AS count FROM items
      `

      expect(countErr).toBeNull()
      expect(countRows).toEqual([{ count: 1 }])

      const [versionRows, versionErr] = await database.sql<{
        user_version: number
      }>`PRAGMA user_version`

      expect(versionErr).toBeNull()
      expect(versionRows).toEqual([{ user_version: 2 }])

      writeFileSync(
        path.join(root, '003-broken.sql'),
        'INVALID SQL STATEMENT;'
      )

      await expect(
        runMigrations({ url, migrationsDir: root })
      ).rejects.toThrow('Migration 003-broken.sql failed')

      rmSync(path.join(root, '003-broken.sql'))
      writeFileSync(path.join(root, '004-gap.sql'), 'SELECT 4;')

      await expect(
        runMigrations({ url, migrationsDir: root })
      ).rejects.toThrow(
        'Expected migration 003-*.sql, found 004-gap.sql.'
      )
    })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('exports only sql and transaction and handles params, foreign keys, errors, and rollbacks', async () => {
  expect(Object.keys(database).sort()).toEqual(['sql', 'transaction'])

  await withTempRqlite(async () => {
    const { sql, transaction } = database

    const [, schemaErr] = await transaction(async () => {
      await sql`
        CREATE TABLE parents (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          active INTEGER NOT NULL
        ) STRICT
      `
      await sql`
        CREATE TABLE children (
          id INTEGER PRIMARY KEY,
          parent_id INTEGER NOT NULL REFERENCES parents(id)
        ) STRICT
      `
    })

    expect(schemaErr).toBeNull()

    const [inserted, insertErr] = await sql`
      INSERT INTO parents (id, name, active)
      VALUES (${1}, ${'alpha'}, ${true})
    `

    expect(insertErr).toBeNull()
    expect(inserted).toEqual([])

    const [rows, readErr] = await sql<{
      id: number
      name: string
      active: number
    }>`
      SELECT id, name, active FROM parents WHERE active = ${true}
    `

    expect(readErr).toBeNull()
    expect(rows).toEqual([{ id: 1, name: 'alpha', active: 1 }])

    const [missing, missingErr] = await sql`
      SELECT id FROM parents WHERE active = ${false}
    `

    expect(missingErr).toBeNull()
    expect(missing).toEqual([])

    const [fkData, fkErr] = await sql`
      INSERT INTO children (parent_id) VALUES (${999})
    `

    expect(fkData).toBeNull()
    expect(fkErr?.message).toContain('FOREIGN KEY')

    const [txFail, txFailErr] = await transaction(async () => {
      const [buffered, bufErr] = await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${2}, ${'rolled-back'}, ${false})
      `

      expect(bufErr).toBeNull()
      expect(buffered).toEqual([])

      await sql`INSERT INTO children (parent_id) VALUES (${999})`
    })

    expect(txFail).toBeNull()
    expect(txFailErr?.message).toContain('FOREIGN KEY')

    const [throwData, throwErr] = await transaction(async () => {
      await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${3}, ${'thrown'}, ${true})
      `
      throw new Error('boom')
    })

    expect(throwData).toBeNull()
    expect(throwErr?.message).toBe('boom')

    const [after, afterErr] = await sql<{ id: number }>`
      SELECT id FROM parents ORDER BY id
    `

    expect(afterErr).toBeNull()
    expect(after).toEqual([{ id: 1 }])

    const [txOk, txOkErr] = await transaction(async () => {
      await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${2}, ${'beta'}, ${false})
      `
      await sql`SELECT id FROM parents ORDER BY id`
    })

    expect(txOkErr).toBeNull()
    expect(txOk).toEqual([[], [{ id: 1 }, { id: 2 }]])

    const [, nestedOuterErr] = await transaction(async () => {
      await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${3}, ${'outer-kept'}, ${true})
      `

      const [innerData, innerErr] = await transaction(async () => {
        await sql`
          INSERT INTO parents (id, name, active)
          VALUES (${4}, ${'inner-rolled-back'}, ${true})
        `
        throw new Error('inner boom')
      })

      expect(innerData).toBeNull()
      expect(innerErr?.message).toBe('inner boom')

      const [, innerOkErr] = await transaction(async () => {
        await sql`
          INSERT INTO parents (id, name, active)
          VALUES (${5}, ${'inner-committed'}, ${true})
        `
      })

      expect(innerOkErr).toBeNull()
    })

    expect(nestedOuterErr).toBeNull()

    const [badParamData, badParamErr] = await transaction(
      async () => {
        await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${6}, ${'must-abort'}, ${true})
      `
        await sql`
        INSERT INTO parents (id, name, active)
        VALUES (${7}, ${Number.NaN}, ${true})
      `
      }
    )

    expect(badParamData).toBeNull()
    expect(badParamErr).toBeInstanceOf(TypeError)

    const [finalRows, finalErr] = await sql<{ id: number }>`
      SELECT id FROM parents ORDER BY id
    `

    expect(finalErr).toBeNull()
    expect(finalRows).toEqual([
      { id: 1 },
      { id: 2 },
      { id: 3 },
      { id: 5 }
    ])
  })

  const prevUrl = Bun.env.RQLITE_URL

  Bun.env.RQLITE_URL = 'http://127.0.0.1:1'

  try {
    const [data, err] = await database.sql`SELECT 1`

    expect(data).toBeNull()
    expect(err).toBeInstanceOf(Error)
  } finally {
    if (prevUrl === undefined) {
      delete Bun.env.RQLITE_URL
    } else {
      Bun.env.RQLITE_URL = prevUrl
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
