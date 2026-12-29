import { getContext } from '../../context.ts'
import { Head } from '../../ui/index.ts'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  readThemePreferences,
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

export interface BenchCrumb {
  label: string
  href?: string
}

export interface BenchLayoutProps {
  stories: readonly LoadedStory[]
  activePath: string
  breadcrumbs?: readonly BenchCrumb[]
  inspector?: unknown
  wide?: boolean
  children: unknown
}

export function BenchLayout({
  stories,
  activePath,
  breadcrumbs,
  inspector,
  wide = false,
  children
}: BenchLayoutProps): unknown {
  const groups = groupStories(stories)
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const prefs = readThemePreferences(cookie)
  const themeHref = themeStylesheetHref(prefs.active.id)
  const hasInspector = inspector !== undefined && inspector !== null

  return (
    <div
      id='bench-shell'
      class={hasInspector ? `${css.shell} ${css.shellWithInspector}` : css.shell}
      data-theme={prefs.active.mode}
      data-preset={prefs.active.id}
      data-glow={prefs.glow ? 'true' : 'false'}
      data-layer='2'
      data-stress='false'
      data-dir='ltr'
    >
      <Head>
        <title>Sense Studio</title>
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href={themeHref}
        />
      </Head>

      <div class={css.atmosphere} aria-hidden='true' />

      <aside class={css.sidebar}>
        <div class={css.sidebarHead}>
          <a href='/sense' class={css.brand}>
            <span class={css.brandMark} aria-hidden='true' />
            <span class={css.brandCopy}>
              <span class={css.brandTitle}>Sense Studio</span>
              <span class={css.brandSub}>{stories.length} primitives · 59 themes</span>
            </span>
          </a>
          <div class={css.searchWrap}>
            <input
              id='bench-search'
              type='search'
              placeholder='Filter components…'
              aria-label='Filter Sense components'
              oninput={filterBenchNav}
              class={css.search}
            />
            <kbd class={css.searchHint} aria-hidden='true'>/</kbd>
          </div>
        </div>

        <div class={css.sidebarNav}>
          <nav class={css.navLinks} aria-label='Studio views'>
            <a
              href='/sense'
              aria-current={activePath === '/sense' ? 'page' : undefined}
              class={css.navLink}
            >
              <span>Catalog</span>
              <span class={css.navCount}>{stories.length}</span>
            </a>
            <a
              href='/sense/tokens'
              aria-current={activePath === '/sense/tokens' ? 'page' : undefined}
              class={css.navLink}
            >
              <span>Tokens & Elevation</span>
              <span class={css.navCount}>37</span>
            </a>
            <a
              href='/sense/matrix'
              aria-current={activePath === '/sense/matrix' ? 'page' : undefined}
              class={css.navLink}
            >
              <span>Theme Matrix</span>
              <span class={css.navCount}>59</span>
            </a>
          </nav>

          {groups.map((group) => (
            <div key={group.group} data-bench-group='' class={css.group}>
              <div class={css.groupHead}>
                <span class={css.groupLabel}>{group.group}</span>
                <span class={css.groupCount} data-group-count=''>{group.items.length}</span>
              </div>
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
                    <span class={css.navItemTitle}>{item.meta.title}</span>
                    {item.meta.status === 'draft' ? (
                      <span class={css.draftDot} title='draft' />
                    ) : null}
                  </a>
                )
              })}
            </div>
          ))}
        </div>
      </aside>

      <div class={css.workspace}>
        <header class={css.toolbar} role='toolbar' aria-label='Studio controls'>
          <nav class={css.crumbs} aria-label='Breadcrumb'>
            <a href='/sense' class={css.crumbLink}>Sense</a>
            {breadcrumbs?.map((crumb) => (
              <>
                <span class={css.crumbSep} aria-hidden='true'>/</span>
                {crumb.href ? (
                  <a href={crumb.href} class={css.crumbLink}>{crumb.label}</a>
                ) : (
                  <span class={css.crumbCurrent}>{crumb.label}</span>
                )}
              </>
            ))}
          </nav>

          <div class={css.viewportGroup} role='group' aria-label='Viewport width'>
            <button type='button' class={css.vpBtn} data-viewport='100%' data-active='true' aria-pressed='true' onclick={setBenchViewport}>Full</button>
            <button type='button' class={css.vpBtn} data-viewport='1024px' data-active='false' aria-pressed='false' onclick={setBenchViewport}>1024</button>
            <button type='button' class={css.vpBtn} data-viewport='780px' data-active='false' aria-pressed='false' onclick={setBenchViewport}>780</button>
            <button type='button' class={css.vpBtn} data-viewport='390px' data-active='false' aria-pressed='false' onclick={setBenchViewport}>390</button>
            <button type='button' class={css.vpBtn} data-viewport='320px' data-active='false' aria-pressed='false' onclick={setBenchViewport}>320</button>
          </div>

          <div class={css.toolbarRight}>
            <span class={css.selectWrap}>
              <select
                id='bench-theme-select'
                aria-label='Active theme'
                onchange={changeBenchTheme}
                class={css.select}
              >
                <optgroup label={`Dark (${DARK_THEMES.length})`}>
                  {DARK_THEMES.map((theme) => (
                    <option
                      key={theme.id}
                      value={theme.id}
                      data-mode={theme.mode}
                      selected={theme.id === prefs.active.id}
                    >
                      {theme.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Light (${LIGHT_THEMES.length})`}>
                  {LIGHT_THEMES.map((theme) => (
                    <option
                      key={theme.id}
                      value={theme.id}
                      data-mode={theme.mode}
                      selected={theme.id === prefs.active.id}
                    >
                      {theme.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </span>

            <span class={css.selectWrap}>
              <select
                id='bench-layer-select'
                aria-label='Canvas surface layer'
                onchange={setBenchElevation}
                class={css.select}
              >
                <option value='0'>L0 · --bg</option>
                <option value='1'>L1 · --pane-tint</option>
                <option value='2' selected>L2 · --panel-bg</option>
                <option value='3'>L3 · --surface</option>
                <option value='4'>L4 · --surface-foot</option>
              </select>
            </span>

            <div class={css.toggleGroup} role='group' aria-label='Stress toggles'>
              <button
                type='button'
                class={css.toggleBtn}
                data-active='false'
                aria-pressed='false'
                title='Flip specimen text direction (LTR / RTL)'
                onclick={toggleBenchDir}
              >
                RTL
              </button>
              <button
                type='button'
                class={css.toggleBtn}
                data-active={prefs.glow ? 'true' : 'false'}
                aria-pressed={prefs.glow ? 'true' : 'false'}
                title='Toggle ambient theme glow'
                onclick={toggleBenchGlow}
              >
                Glow
              </button>
              <button
                type='button'
                class={css.toggleBtn}
                data-active='false'
                aria-pressed='false'
                title='Scale all --text-* tokens to 200% (WCAG text resize check)'
                onclick={toggleBenchStress}
              >
                200%
              </button>
            </div>
          </div>
        </header>

        <div class={hasInspector ? `${css.body} ${css.bodyWithInspector}` : css.body}>
          <main class={css.content}>
            <div
              id='bench-stage'
              data-bench-stage-frame=''
              data-constrained='false'
              class={wide ? `${css.stage} ${css.stageWide}` : css.stage}
            >
              <div class={css.stageFlags} data-stage-flags='' hidden>
                <span class={css.flagBadge} data-viewport-badge='' hidden>Full</span>
                <span class={css.flagBadge} data-stress-badge='' hidden>200% Text Resize</span>
                <span class={css.flagBadge} data-dir-badge='' hidden>RTL</span>
              </div>
              {children}
            </div>
          </main>

          {hasInspector ? (
            <aside class={css.inspector} aria-label='Component inspector'>
              <div class={css.inspectorHead}>
                <span class={css.inspectorTitle}>Inspector</span>
                <span class={css.inspectorTheme} data-theme-label=''>
                  {prefs.active.label} · {prefs.active.mode}
                </span>
              </div>
              <div class={css.inspectorBody}>
                {inspector}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
