import { getContext } from '../../context.ts'
import { Head } from '../../ui/index.ts'
import {
  readThemePreferences,
  THEMES,
  themeStylesheetHref
} from '../themes/index.ts'
import {
  changeBenchTheme,
  filterBenchNav,
  setBenchElevation,
  setBenchViewport,
  toggleBenchDir,
  toggleBenchGlow,
  toggleBenchStress
} from './browser.ts'
import { groupStories } from './catalog.ts'
import * as css from './style.css'

import type { LoadedStory } from './catalog.ts'

export interface BenchLayoutProps {
  stories: readonly LoadedStory[]
  activePath: string
  children: unknown
}

export function BenchLayout({
  stories,
  activePath,
  children
}: BenchLayoutProps): unknown {
  const groups = groupStories(stories)
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const prefs = readThemePreferences(cookie)
  const themeHref = themeStylesheetHref(prefs.active.id)

  return (
    <div
      class={css.shell}
      data-theme={prefs.active.mode}
      data-preset={prefs.active.id}
    >
      <Head>
        <title>Sense Bench</title>
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href={themeHref}
        />
      </Head>
      <aside class={css.sidebar}>
        <a href='/sense' class={css.brand}>
          <span class={css.brandTitle}>Sense Bench</span>
          <span class={css.brandSub}>{stories.length} primitives · 59 themes</span>
        </a>
        <input
          type='search'
          placeholder='Filter components…'
          aria-label='Filter Sense components'
          oninput={filterBenchNav}
          class={css.search}
        />
        <nav class={css.navLinks} aria-label='Workbench views'>
          <a href='/sense' aria-current={activePath === '/sense' ? 'page' : undefined} class={css.navLink}>
            <span>Catalog</span>
          </a>
          <a href='/sense/tokens' aria-current={activePath === '/sense/tokens' ? 'page' : undefined} class={css.navLink}>
            <span>Tokens & Elevation</span>
          </a>
          <a href='/sense/matrix' aria-current={activePath === '/sense/matrix' ? 'page' : undefined} class={css.navLink}>
            <span>Theme Matrix</span>
          </a>
        </nav>
        {groups.map((group) => (
          <div key={group.group} data-bench-group='' class={css.group}>
            <span class={css.groupLabel}>{group.group}</span>
            {group.items.map((item) => {
              const href = `/sense/${item.meta.id}`

              return (
                <a
                  key={item.meta.id}
                  href={href}
                  data-bench-item={`${item.meta.title} ${item.meta.group} ${item.meta.pattern}`}
                  aria-current={activePath === href ? 'page' : undefined}
                  class={css.navLink}
                >
                  <span>{item.meta.title}</span>
                  <span class={css.dot} title={item.meta.status} />
                </a>
              )
            })}
          </div>
        ))}
      </aside>
      <div class={css.main}>
        <div class={css.toolbar} role='toolbar' aria-label='Bench controls'>
          <select
            aria-label='Active theme'
            onchange={changeBenchTheme}
            class={css.select}
          >
            {THEMES.map((theme) => (
              <option
                key={theme.id}
                value={theme.id}
                selected={theme.id === prefs.active.id}
              >
                {theme.label} ({theme.mode})
              </option>
            ))}
          </select>
          <select
            aria-label='Surface layer'
            onchange={setBenchElevation}
            class={css.select}
          >
            <option value='0'>Layer 0 (--bg)</option>
            <option value='1'>Layer 1 (--pane-tint)</option>
            <option value='2' selected>Layer 2 (--panel-bg)</option>
            <option value='3'>Layer 3 (--surface)</option>
            <option value='4'>Layer 4 (--surface-foot)</option>
          </select>
          <button type='button' class={css.ctrl} data-viewport='100%' onclick={setBenchViewport}>100%</button>
          <button type='button' class={css.ctrl} data-viewport='780px' onclick={setBenchViewport}>780px</button>
          <button type='button' class={css.ctrl} data-viewport='390px' onclick={setBenchViewport}>390px</button>
          <button type='button' class={css.ctrl} data-viewport='320px' onclick={setBenchViewport}>320px</button>
          <button type='button' class={css.ctrl} onclick={toggleBenchDir}>LTR / RTL</button>
          <button type='button' class={css.ctrl} onclick={toggleBenchGlow}>Glow</button>
          <button type='button' class={css.ctrl} onclick={toggleBenchStress}>Stress 200%</button>
        </div>
        <main class={css.content}>
          <div id='bench-stage' data-layer='2' class={css.stage}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
