import {
  attachActionUrls,
  discoverActions,
  generateActionsModule
} from './actions.ts'
import { loadMigrations } from './migrations.ts'
import { discoverRoutes, generateRoutesModule } from './routes.ts'
import {
  discoverViewAssets,
  transformViewModule
} from './view-assets.ts'
import { extractRoute, resolveActionScope } from './view-scope.ts'

import { expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

test('attaches __assets directly onto anonymous and named view default exports', () => {
  const anonymous = transformViewModule(
    'export default () => <h1>hi</h1>\n',
    {
      stylesheet: '/static/Home/style.css',
      browserScript: '/static/Home/browser.js'
    }
  )

  expect(anonymous).toContain('const __view = () => <h1>hi</h1>')
  expect(anonymous).toContain(
    '__view.__assets = {"stylesheet":"/static/Home/style.css","browserScript":"/static/Home/browser.js"}'
  )
  expect(anonymous).not.toContain('import ')

  const named = transformViewModule(
    'export default function Card() { return <div /> }\n',
    { stylesheet: '/static/Card/style.css' }
  )

  expect(named).toContain('function Card() { return <div /> }')
  expect(named).toContain(
    'Card.__assets = {"stylesheet":"/static/Card/style.css"}'
  )
  expect(named).not.toContain('import ')

  expect(
    transformViewModule('export default () => <p>plain</p>\n', {})
  ).toBe('export default () => <p>plain</p>\n')
})

test('discovers sibling style.css and browser.ts only inside viewsDir', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'view-assets-test-'))
  const viewsDir = path.join(root, 'views')
  const nestedDir = path.join(viewsDir, 'Forum', 'Thread')

  try {
    mkdirSync(nestedDir, { recursive: true })
    writeFileSync(
      path.join(nestedDir, 'index.tsx'),
      'export default () => null\n'
    )
    writeFileSync(path.join(nestedDir, 'style.css'), '.thread {}')
    writeFileSync(path.join(nestedDir, 'browser.ts'), 'export {}')

    expect(
      await discoverViewAssets(
        viewsDir,
        path.join(nestedDir, 'index.tsx')
      )
    ).toEqual({
      stylesheet: '/static/Forum/Thread/style.css',
      browserScript: '/static/Forum/Thread/browser.js'
    })

    expect(
      await discoverViewAssets(viewsDir, path.join(root, 'outside.tsx'))
    ).toEqual({})
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('resolves view scopes, attaches __actionUrl, and emits virtual:actions manifest', async () => {
  expect(resolveActionScope('Home', '/')).toBe('Home')
  expect(resolveActionScope('Api', '/api-demo')).toBe('api-demo')
  expect(resolveActionScope('Run', '/database/run/')).toBe(
    'database/run'
  )
  expect(resolveActionScope('LanguagePicker')).toBe('LanguagePicker')
  expect(extractRoute("export const route = '/live'\n")).toBe('/live')

  const transformed = attachActionUrls(
    [
      'export type Input = { name: string }',
      'export function save() {}',
      'export async function remove() {}',
      'export default function ignored() {}'
    ].join('\n'),
    'forum/thread'
  )

  expect(transformed).toContain(
    'save.__actionUrl = "/api?fn=forum/thread/save"'
  )
  expect(transformed).toContain(
    'remove.__actionUrl = "/api?fn=forum/thread/remove"'
  )
  expect(transformed).not.toContain('import ')
  expect(transformed).not.toContain('forum/thread/default')
  expect(transformed).not.toContain('forum/thread/Input')

  const root = mkdtempSync(path.join(tmpdir(), 'actions-test-'))
  const viewsDir = path.join(root, 'views')

  try {
    mkdirSync(path.join(viewsDir, 'Live'), { recursive: true })
    writeFileSync(
      path.join(viewsDir, 'Live', 'index.tsx'),
      "export const route = '/live'\nexport default () => null\n"
    )
    writeFileSync(
      path.join(viewsDir, 'Live', 'api.ts'),
      'export function refresh() {}\n'
    )

    const discovered = await discoverActions(viewsDir)

    expect(discovered).toEqual([
      {
        file: path.join(viewsDir, 'Live', 'api.ts'),
        scope: 'live',
        exports: ['refresh']
      }
    ])

    const generated = generateActionsModule(discovered)

    expect(generated).toContain('"live/refresh": a0')
    expect(generated).toContain('refresh as a0')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('discovers routes only (no api.ts side effects) and generates static imports', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'routes-test-'))
  const viewsDir = path.join(root, 'views')

  try {
    mkdirSync(path.join(viewsDir, '@Root'), { recursive: true })
    mkdirSync(path.join(viewsDir, 'Home'), { recursive: true })
    mkdirSync(path.join(viewsDir, 'Shared'), { recursive: true })

    writeFileSync(
      path.join(viewsDir, '@Root', 'index.tsx'),
      'export default ({ children }) => children\n'
    )
    writeFileSync(
      path.join(viewsDir, 'Home', 'index.tsx'),
      "export const route = '/'\nexport default () => <div />\n"
    )
    writeFileSync(
      path.join(viewsDir, 'Home', 'api.ts'),
      'export function ping() {}\n'
    )
    writeFileSync(
      path.join(viewsDir, 'Shared', 'index.tsx'),
      'export default () => <span />\n'
    )

    const discovered = await discoverRoutes(viewsDir)

    expect(discovered.rootFile).toBe(
      path.join(viewsDir, '@Root', 'index.tsx')
    )
    expect(discovered.viewRoutes).toEqual([
      {
        route: '/',
        file: path.join(viewsDir, 'Home', 'index.tsx')
      }
    ])

    const generated = generateRoutesModule(discovered)

    expect(generated).toContain('export { Document }')
    expect(generated).toContain('"/": View0')
    expect(generated).not.toContain('api.ts')

    const expanded = generateRoutesModule({
      rootFile: discovered.rootFile,
      viewRoutes: [
        { route: '/items', file: path.join(viewsDir, 'Home', 'index.tsx') }
      ]
    })

    expect(expanded).toContain('"/items": View0')
    expect(expanded).toContain('"/items/": View0')

    mkdirSync(path.join(viewsDir, 'Duplicate'), { recursive: true })
    writeFileSync(
      path.join(viewsDir, 'Duplicate', 'index.tsx'),
      "export const route = '/'\nexport default () => null\n"
    )

    await expect(discoverRoutes(viewsDir)).rejects.toThrow(
      'Duplicate route "/"'
    )

    expect(() =>
      generateActionsModule([
        { file: 'a/api.ts', scope: 'live', exports: ['refresh'] },
        { file: 'b/api.ts', scope: 'live', exports: ['refresh'] }
      ])
    ).toThrow('Duplicate action "live/refresh"')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('loads sequential SQL migrations and rejects gaps', async () => {
  const root = mkdtempSync(path.join(tmpdir(), 'migrations-test-'))

  try {
    expect(await loadMigrations(path.join(root, 'missing'))).toEqual([])

    writeFileSync(path.join(root, '001-init.sql'), 'SELECT 1;')
    writeFileSync(path.join(root, '002-users.sql'), 'SELECT 2;')

    expect(await loadMigrations(root)).toEqual([
      { file: '001-init.sql', sql: 'SELECT 1;' },
      { file: '002-users.sql', sql: 'SELECT 2;' }
    ])

    writeFileSync(path.join(root, '004-gap.sql'), 'SELECT 4;')

    await expect(loadMigrations(root)).rejects.toThrow(
      'Expected migration 003-*.sql, found 004-gap.sql.'
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
