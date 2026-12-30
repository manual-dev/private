import { loadAllStories } from '../../app/views/Sense/catalog.ts'
import { requests } from '../context.ts'
import { renderToString } from '../jsx.ts'
import { buildClientAssets } from '../plugins/assets.ts'
import { buildIconStylesCss } from '../ui/Icon/index.tsx'
import { contrastRatio } from './_internal/contrast.ts'
import {
  AlertDialog,
  Avatar,
  Breadcrumb,
  CommandPalette,
  Dialog,
  DialogHeader,
  Field,
  IconButton,
  Meter,
  NavTabs,
  Notice,
  ProgressBar,
  RangeSlider,
  Switch,
  THEME_TOKEN_NAMES,
  Table,
  Tabs
} from './index.ts'

import { describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const senseDir = path.resolve(import.meta.dir)
const viewsDir = path.resolve(senseDir, '../../app/views')
const flexPattern = /display\s*:\s*(?:inline-)?flex\b/g
const hexOrRgbPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g
const crossImportPattern =
  /@import\s+['"]\.\.\/([^/'"]+)\/[^'"]*\.css['"]/g
const themeTokenPattern = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g

async function renderHtml(
  factory: () => unknown
): Promise<{ html: string; iconCss: string }> {
  const ctx = {
    request: new Request('http://localhost/sense'),
    url: new URL('http://localhost/sense'),
    params: {},
    statusCode: 200,
    headers: new Headers(),
    icons: new Map<string, string>()
  }
  const html = await requests.run(ctx, () =>
    renderToString(factory())
  )
  const iconCss = buildIconStylesCss(ctx.icons)

  return { html, iconCss }
}

describe('Sense UI Library — Standards & Compliance Suite', () => {
  test('1. SSR render contract for every story variant', async () => {
    const stories = await loadAllStories()

    expect(stories.length).toBeGreaterThanOrEqual(75)

    for (const entry of stories) {
      expect(entry.stories.length).toBeGreaterThan(0)

      for (const variant of entry.stories) {
        const { html } = await renderHtml(() => variant.render())

        expect(typeof html).toBe('string')
        expect(html.length).toBeGreaterThan(0)
      }
    }
  })

  test('2. Icon integrity across all stories', async () => {
    const stories = await loadAllStories()

    for (const entry of stories) {
      for (const variant of entry.stories) {
        const { html, iconCss } = await renderHtml(() =>
          variant.render()
        )

        if (html.includes('class="icon ')) {
          expect(iconCss).toContain(
            'mask-image:url("data:image/svg+xml,'
          )
        }
      }
    }
  })

  test('3. WAI-ARIA & APG contracts', async () => {
    const cases: Array<[string, () => unknown, string[]]> = [
      [
        'Switch',
        () => (
          <Switch
            ariaLabel='Notifications'
            checked
          />
        ),
        [
          'role="switch"',
          'aria-checked="true"',
          'aria-label="Notifications"'
        ]
      ],
      [
        'RangeSlider',
        () => (
          <RangeSlider
            id='rs'
            value={40}
            unit='%'
            ariaLabel='Volume'
          />
        ),
        ['type="range"', 'aria-valuetext="40%"', '<output']
      ],
      [
        'Tabs',
        () => (
          <Tabs
            id='tb'
            ariaLabel='Demo'
            items={[
              { id: 'a', label: 'A', content: 'A' },
              { id: 'b', label: 'B', content: 'B' }
            ]}
          />
        ),
        [
          'role="tablist"',
          'role="tab"',
          'role="tabpanel"',
          'aria-controls="tb-panel-a"'
        ]
      ],
      [
        'NavTabs',
        () => (
          <NavTabs
            ariaLabel='Sections'
            items={[{ label: 'One', href: '/one', active: true }]}
          />
        ),
        ['<nav', 'aria-current="page"']
      ],
      [
        'Dialog',
        () => (
          <Dialog
            id='dg'
            labelledBy='dg-t'
          >
            <DialogHeader
              titleId='dg-t'
              title='Edit'
            />
          </Dialog>
        ),
        ['<dialog', 'aria-labelledby="dg-t"']
      ],
      [
        'AlertDialog',
        () => (
          <AlertDialog
            id='ad'
            labelledBy='ad-t'
            describedBy='ad-d'
            title='Delete'
            description='Sure?'
          />
        ),
        [
          'role="alertdialog"',
          'aria-labelledby="ad-t"',
          'aria-describedby="ad-d"'
        ]
      ],
      [
        'CommandPalette',
        () => (
          <CommandPalette
            id='cp'
            items={[{ id: '1', label: 'Home', href: '/' }]}
          />
        ),
        [
          'role="combobox"',
          'role="listbox"',
          'role="option"',
          'aria-activedescendant'
        ]
      ],
      [
        'Breadcrumb',
        () => (
          <Breadcrumb
            items={[{ label: 'Home', href: '/' }, { label: 'Here' }]}
          />
        ),
        ['aria-label="Breadcrumb"', 'aria-current="page"']
      ],
      [
        'Notice',
        () => (
          <Notice
            del
            title='Failed'
          >
            Oops
          </Notice>
        ),
        ['role="alert"', 'aria-live="assertive"']
      ],
      [
        'IconButton',
        () => (
          <IconButton
            icon='plus'
            ariaLabel='Add item'
          />
        ),
        ['aria-label="Add item"', 'type="button"']
      ],
      [
        'Field',
        () => (
          <Field
            label='Name'
            htmlFor='nm'
            hint='Short'
            error='Required'
          >
            <input
              id='nm'
              type='text'
            />
          </Field>
        ),
        ['for="nm"', 'role="alert"', 'id="nm-hint"']
      ],
      [
        'ProgressBar',
        () => (
          <ProgressBar
            value={50}
            label='Sync'
          />
        ),
        ['<progress', 'aria-label="Sync"']
      ],
      [
        'Meter',
        () => (
          <Meter
            value={60}
            label='Disk'
          />
        ),
        ['<meter', 'aria-label="Disk"']
      ],
      [
        'Table',
        () => (
          <Table caption='Log'>
            <thead>
              <tr>
                <th scope='col'>A</th>
              </tr>
            </thead>
          </Table>
        ),
        ['<caption', 'scope="col"']
      ],
      [
        'Avatar',
        () => <Avatar alt='Ada Lovelace' />,
        ['role="img"', 'aria-label="Ada Lovelace"']
      ]
    ]

    for (const [, factory, expected] of cases) {
      const { html } = await renderHtml(factory)

      for (const fragment of expected) {
        expect(html).toContain(fragment)
      }
    }
  })

  test('4. WCAG 2.2 contrast & 59-theme parity', () => {
    const themesDir = path.join(senseDir, 'themes')
    const files = [
      ...new Bun.Glob('*.css').scanSync(themesDir)
    ].sort()

    expect(files.length).toBe(59)

    for (const filename of files) {
      const source = readFileSync(
        path.join(themesDir, filename),
        'utf8'
      )
      const tokens = new Map<string, string>()

      for (const match of source.matchAll(themeTokenPattern)) {
        tokens.set(match[1], match[2].trim())
      }

      for (const required of THEME_TOKEN_NAMES) {
        expect(tokens.has(required)).toBe(true)
      }

      expect(
        contrastRatio(
          tokens.get('--ink') ?? '',
          tokens.get('--panel-bg') ?? ''
        )
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrastRatio(
          tokens.get('--ink-2') ?? '',
          tokens.get('--panel-bg') ?? ''
        )
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrastRatio(
          tokens.get('--btn-fg') ?? '',
          tokens.get('--btn-bg') ?? ''
        )
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('5. CSS standards, cascade layers & strict component isolation', () => {
    const layers = readFileSync(
      path.join(senseDir, 'layers.css'),
      'utf8'
    )

    expect(layers).toContain(
      '@layer sense.reset, sense.tokens, sense.themes, sense.primitives, app.chrome, app.views;'
    )
    expect(layers).toContain('prefers-reduced-motion')
    expect(layers).toContain('forced-colors')

    for (const rel of new Bun.Glob('**/*.css').scanSync(senseDir)) {
      if (rel.startsWith('themes/')) {
        continue
      }

      const source = readFileSync(path.join(senseDir, rel), 'utf8')

      expect([...source.matchAll(flexPattern)].length).toBe(0)
      expect([...source.matchAll(crossImportPattern)].length).toBe(0)

      if (rel !== 'tokens.css' && rel !== 'bench/swatches.css') {
        expect([...source.matchAll(hexOrRgbPattern)].length).toBe(0)
      }
    }

    const inlineStylePattern = /\bstyle=/g

    for (const rel of new Bun.Glob('**/*.tsx').scanSync(senseDir)) {
      if (rel.includes('.test.')) {
        continue
      }

      const source = readFileSync(path.join(senseDir, rel), 'utf8')

      expect([...source.matchAll(inlineStylePattern)].length).toBe(0)
    }
  })

  test('6. Story, export barrel & token sync', () => {
    const barrel = readFileSync(
      path.join(senseDir, 'index.ts'),
      'utf8'
    )

    expect(barrel).not.toContain('./bench')
    expect(barrel).not.toContain('story.tsx')

    for (const rel of new Bun.Glob('*/index.tsx').scanSync(
      senseDir
    )) {
      const folder = rel.split('/')[0]

      if (
        folder === 'bench' ||
        folder === 'themes' ||
        folder === '_internal'
      ) {
        continue
      }

      expect(
        existsSync(path.join(senseDir, folder, 'story.tsx'))
      ).toBe(true)
      expect(barrel).toContain(`./${folder}/index.tsx`)
    }

    const tokensCss = readFileSync(
      path.join(senseDir, 'tokens.css'),
      'utf8'
    )
    const tokensJson = readFileSync(
      path.join(senseDir, 'tokens.json'),
      'utf8'
    )

    expect(tokensCss.length).toBeGreaterThan(0)
    expect(() => JSON.parse(tokensJson)).not.toThrow()
  })

  test('7. Production build excludes bench, stories, and tests', async () => {
    const tempRoot = mkdtempSync(
      path.join(tmpdir(), 'sense-unit-prod-')
    )
    const tempStatic = path.join(tempRoot, 'static')

    try {
      const manifest = await buildClientAssets(viewsDir, tempStatic, {
        senseDir,
        includeBench: false
      })
      const keys = Object.keys(manifest)
      const leaks = keys.filter(
        (key) =>
          key.includes('/sense/bench') ||
          key.includes('/story.') ||
          key.endsWith('/story') ||
          key.includes('.unit.test')
      )

      expect(leaks).toEqual([])
      expect(
        existsSync(path.join(tempStatic, 'sense/themes/espresso.css'))
      ).toBe(true)
    } finally {
      rmSync(tempRoot, { recursive: true, force: true })
    }
  })
})
