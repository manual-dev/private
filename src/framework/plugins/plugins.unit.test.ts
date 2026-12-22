import { attachActionUrls, buildActionsModule } from './actions.ts'
import { loadMigrations, runMigrations } from './migrations.ts'
import { buildRoutesModule } from './routes.ts'
import { attachViewAssets } from './view-assets.ts'

import { Database } from 'bun:sqlite'
import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

test('attaches __assets directly onto view default exports', () => {
  const anonymous = attachViewAssets('export default () => <h1>hi</h1>\n', {
    stylesheet: '/static/Home/style.css',
    browserScript: '/static/Home/browser.js'
  })

  expect(anonymous).toContain('const __view = () => <h1>hi</h1>')
  expect(anonymous).toContain(
    '__view.__assets = {"stylesheet":"/static/Home/style.css","browserScript":"/static/Home/browser.js"}'
  )

  const named = attachViewAssets('export default function Card() { return <div /> }\n', {
    stylesheet: '/static/Card/style.css'
  })

  expect(named).toContain('function Card() { return <div /> }')
  expect(named).toContain('Card.__assets = {"stylesheet":"/static/Card/style.css"}')
  expect(attachViewAssets('export default () => <p>plain</p>\n', {})).toBe(
    'export default () => <p>plain</p>\n'
  )
})

test('attaches __actionUrl and builds virtual:actions with duplicate detection', async () => {
  const transformed = attachActionUrls(
    'export type Input = { name: string }\nexport function save() {}\nexport async function remove() {}\nexport default function ignored() {}',
    'forum/thread'
  )

  expect(transformed).toContain('save.__actionUrl = "/api?fn=forum/thread/save"')
  expect(transformed).toContain('remove.__actionUrl = "/api?fn=forum/thread/remove"')
  expect(transformed).not.toContain('forum/thread/default')
  expect(transformed).not.toContain('forum/thread/Input')

  const root = mkdtempSync(path.join(tmpdir(), 'actions-test-'))

  try {
    mkdirSync(path.join(root, 'Live'), { recursive: true })
    writeFileSync(path.join(root, 'Live', 'index.tsx'), "export const route = '/live'\n")
    writeFileSync(path.join(root, 'Live', 'api.ts'), 'export function refresh() {}\n')

    const code = await buildActionsModule(root)

    expect(code).toContain('"live/refresh": a0')

    mkdirSync(path.join(root, 'Dup'), { recursive: true })
    writeFileSync(path.join(root, 'Dup', 'index.tsx'), "export const route = '/live/'\n")
    writeFileSync(path.join(root, 'Dup', 'api.ts'), 'export function refresh() {}\n')

    await expect(buildActionsModule(root)).rejects.toThrow('Duplicate action "live/refresh"')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('builds virtual:routes with trailing-slash aliases and duplicate detection', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'routes-test-'))

  try {
    mkdirSync(path.join(root, '@Root'), { recursive: true })
    mkdirSync(path.join(root, 'Items'), { recursive: true })
    writeFileSync(path.join(root, '@Root', 'index.tsx'), 'export default ({ children }) => children\n')
    writeFileSync(path.join(root, 'Items', 'index.tsx'), "export const route = '/items'\n")

    const code = await buildRoutesModule(root)

    expect(code).toContain('"/items": V0')
    expect(code).toContain('"/items/": V0')

    mkdirSync(path.join(root, 'Dup'), { recursive: true })
    writeFileSync(path.join(root, 'Dup', 'index.tsx'), "export const route = '/items/'\n")

    await expect(buildRoutesModule(root)).rejects.toThrow('Duplicate route "/items/"')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('runs sequential SQL migrations during preload and rejects gaps', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'migrations-test-'))
  const dbFile = path.join(root, 'app.sqlite')

  try {
    expect(await loadMigrations(path.join(root, 'missing'))).toEqual([])

    writeFileSync(path.join(root, '001-init.sql'), 'CREATE TABLE items (id INTEGER PRIMARY KEY);')
    writeFileSync(path.join(root, '002-users.sql'), 'INSERT INTO items (id) VALUES (1);')

    await runMigrations({ file: dbFile, migrationsDir: root })
    await runMigrations({ file: dbFile, migrationsDir: root })

    const db = new Database(dbFile, { readonly: true })

    try {
      expect(db.query('SELECT COUNT(*) AS count FROM items').get()).toEqual({ count: 1 })
      expect(db.query('PRAGMA user_version').get()).toEqual({ user_version: 2 })
    } finally {
      db.close()
    }

    writeFileSync(path.join(root, '004-gap.sql'), 'SELECT 4;')

    await expect(runMigrations({ file: dbFile, migrationsDir: root })).rejects.toThrow(
      'Expected migration 003-*.sql, found 004-gap.sql.'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
