import {
  applyBenchTheme,
  closeBenchDrawer,
  filterBenchNav,
  setBenchDir,
  toggleBenchGlow,
  toggleBenchSidebar
} from './browser.ts'
import { groupStories } from './catalog.ts'
import * as css from './style.css'
import { getContext } from '../../context.ts'
import { Head, Icon } from '../../ui/index.ts'
import { Breadcrumb } from '../Breadcrumb/index.tsx'
import { NavGroup, NavItem, PaneNav } from '../PaneNav/index.tsx'
import { SearchPill } from '../SearchPill/index.tsx'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  readThemePreferences,
  themeStylesheetHref
} from '../themes/index.ts'

import type { LoadedStory } from './catalog.ts'
import type { BreadcrumbItem } from '../Breadcrumb/index.tsx'
import type { ThemeDef } from '../themes/index.ts'

export interface BenchCrumb {
  label: string
  href?: string
}

export interface BenchLayoutProps {
  stories: readonly LoadedStory[]
  activePath: string
  breadcrumbs?: readonly BenchCrumb[]
  wide?: boolean
  children: unknown
}

function renderThemeSwatchOption(theme: ThemeDef, activeId: string): unknown {
  const isActive = theme.id === activeId

  return (
    <button
      key={theme.id}
      type='button'
      class={css.themeOption}
      data-apply-theme={theme.id}
      data-apply-mode={theme.mode}
      data-apply-label={theme.label}
      data-apply-panel={theme.panel}
      data-apply-accent={theme.accent}
      data-active={String(isActive)}
      aria-pressed={String(isActive)}
      onclick={applyBenchTheme}
    >
      <span class={css.themeSwatchPair} aria-hidden='true'>
        <span class={css.swatchPanel} style={`background:${theme.panel}`} />
        <span class={css.swatchAccent} style={`background:${theme.accent}`} />
      </span>
      <span class={css.themeOptLabel}>{theme.label}</span>
    </button>
  )
}

export function BenchLayout({
  stories,
  activePath,
  breadcrumbs,
  wide = false,
  children
}: BenchLayoutProps): unknown {
  const groups = groupStories(stories)
  const cookie = getContext().request.headers.get('cookie') ?? ''
  const prefs = readThemePreferences(cookie)
  const themeHref = themeStylesheetHref(prefs.active.id)
  const totalThemes = DARK_THEMES.length + LIGHT_THEMES.length

  const crumbItems: BreadcrumbItem[] = [
    { label: 'Sense', href: activePath === '/sense' ? undefined : '/sense' },
    ...(breadcrumbs ?? []).map((item) => ({
      label: item.label,
      href: item.href
    }))
  ]

  return (
    <div
      id='bench-shell'
      class={css.shell}
      data-theme={prefs.active.mode}
      data-preset={prefs.active.id}
      data-glow={prefs.glow ? 'true' : 'false'}
      data-layer='2'
      data-stress='false'
      data-dir='ltr'
      data-sidebar-collapsed='false'
      data-drawer-open='false'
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

      <div class={css.frame}>
        <section class={css.window} aria-label='Sense UI Studio'>
          <aside class={css.sidebar} id='bench-sidebar' aria-label='Component catalog'>
            <header class={css.paneHead}>
              <a href='/sense' class={css.brand}>
                <span class={css.brandMark} aria-hidden='true' />
                <span class={css.brandCopy}>
                  <span class={css.brandTitle}>Sense Studio</span>
                  <span class={css.brandSub}>
                    {stories.length} primitives · {totalThemes} themes
                  </span>
                </span>
              </a>
              <button
                type='button'
                class={css.paneClose}
                aria-label='Close catalog sidebar'
                onclick={closeBenchDrawer}
              >
                <Icon name='x' size={15} />
              </button>
            </header>

            <div class={css.sidebarControls}>
              <SearchPill
                id='bench-search'
                placeholder='Filter primitives…'
                ariaLabel='Filter Sense components'
                oninput={filterBenchNav}
                trailing={<kbd class={css.searchHint} aria-hidden='true'>/</kbd>}
              />
            </div>

            <div id='bench-sidebar-scroll' class={css.sidebarScroll}>
              <PaneNav ariaLabel='Studio navigation'>
                <NavGroup label='Workspace'>
                  <NavItem
                    href='/sense'
                    icon='squares-four'
                    count={stories.length}
                    active={activePath === '/sense'}
                  >
                    Catalog
                  </NavItem>
                  <NavItem
                    href='/sense/tokens'
                    icon='stack'
                    count='39'
                    active={activePath === '/sense/tokens'}
                  >
                    Tokens & Layers
                  </NavItem>
                  <NavItem
                    href='/sense/matrix'
                    icon='palette'
                    count={totalThemes}
                    active={activePath === '/sense/matrix'}
                  >
                    Theme Matrix
                  </NavItem>
                </NavGroup>

                {groups.map((group) => (
                  <NavGroup
                    key={group.group}
                    label={group.group}
                    count={group.items.length}
                    data-bench-group=''
                  >
                    {group.items.map((item) => {
                      const href = `/sense/${item.meta.id}`

                      return (
                        <NavItem
                          key={item.meta.id}
                          href={href}
                          active={activePath === href}
                          data-bench-item={`${item.meta.title} ${item.meta.group} ${item.meta.pattern}`}
                          badge={
                            item.meta.status === 'draft' ? (
                              <span class={css.draftDot} title='draft' />
                            ) : item.subparts.length > 0 ? (
                              <span class={css.subpartBadge} title={`${item.subparts.length} co-located parts`}>
                                +{item.subparts.length}
                              </span>
                            ) : undefined
                          }
                        >
                          {item.meta.title}
                        </NavItem>
                      )
                    })}
                  </NavGroup>
                ))}
              </PaneNav>
            </div>

            <footer class={css.paneFoot}>
              <a href='/' class={css.appBackLink}>
                <Icon name='arrow-left' size={13} />
                <span>Back to app</span>
              </a>
            </footer>
          </aside>

          <main class={css.main}>
            <header class={css.bar} role='toolbar' aria-label='Studio environment controls'>
              <div class={css.barStart}>
                <button
                  type='button'
                  class={css.paneToggle}
                  aria-controls='bench-sidebar'
                  aria-expanded='true'
                  aria-label='Toggle component sidebar'
                  title='Toggle sidebar'
                  onclick={toggleBenchSidebar}
                >
                  <Icon name='sidebar-simple' size={16} />
                </button>
                <Breadcrumb items={crumbItems} />
              </div>

              <div class={css.barEnd}>
                <div class={css.dirSwitch} role='group' aria-label='Reading direction'>
                  <button
                    type='button'
                    class={css.dirBtn}
                    data-dir-value='ltr'
                    data-active='true'
                    aria-pressed='true'
                    onclick={setBenchDir}
                  >
                    LTR
                  </button>
                  <button
                    type='button'
                    class={css.dirBtn}
                    data-dir-value='rtl'
                    data-active='false'
                    aria-pressed='false'
                    onclick={setBenchDir}
                  >
                    RTL
                  </button>
                </div>

                <button
                  type='button'
                  class={css.glowBtn}
                  data-glow-toggle=''
                  data-active={prefs.glow ? 'true' : 'false'}
                  aria-pressed={prefs.glow ? 'true' : 'false'}
                  title='Toggle ambient theme glow'
                  onclick={toggleBenchGlow}
                >
                  <span class={css.glowOrb} aria-hidden='true' />
                  <span>Glow</span>
                </button>

                <button
                  type='button'
                  class={css.themeTrigger}
                  popovertarget='bench-theme-popover'
                  aria-haspopup='true'
                  aria-controls='bench-theme-popover'
                >
                  <span class={css.themeSwatchPair} aria-hidden='true'>
                    <span
                      class={css.swatchPanel}
                      data-theme-panel-dot=''
                      style={`background:${prefs.active.panel}`}
                    />
                    <span
                      class={css.swatchAccent}
                      data-theme-accent-dot=''
                      style={`background:${prefs.active.accent}`}
                    />
                  </span>
                  <span class={css.themeTriggerLabel} data-theme-label=''>
                    {prefs.active.label}
                  </span>
                  <span class={css.themeTriggerMode} data-theme-mode=''>
                    {prefs.active.mode}
                  </span>
                  <Icon name='caret-down' size={12} />
                </button>

                <div
                  id='bench-theme-popover'
                  popover='auto'
                  class={css.themePopover}
                  aria-label='Choose theme'
                >
                  <div class={css.themePopHead}>
                    <span class={css.themePopTitle}>Themes ({totalThemes})</span>
                    <a href='/sense/matrix' class={css.themePopLink}>
                      Full matrix →
                    </a>
                  </div>
                  <div class={css.themePopScroll}>
                    <div class={css.themePopSection}>
                      <span class={css.themePopLabel}>Dark · {DARK_THEMES.length}</span>
                      <div class={css.themePopGrid}>
                        {DARK_THEMES.map((theme) => renderThemeSwatchOption(theme, prefs.active.id))}
                      </div>
                    </div>
                    <div class={css.themePopSection}>
                      <span class={css.themePopLabel}>Light · {LIGHT_THEMES.length}</span>
                      <div class={css.themePopGrid}>
                        {LIGHT_THEMES.map((theme) => renderThemeSwatchOption(theme, prefs.active.id))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <div id='bench-main-scroll' class={css.content}>
              <div
                id='bench-stage'
                data-bench-stage-frame=''
                data-constrained='false'
                class={wide ? `${css.stage} ${css.stageWide}` : css.stage}
              >
                <div class={css.stageFlags} data-stage-flags='' hidden>
                  <span class={css.flagBadge} data-viewport-badge='' hidden>Full</span>
                  <span class={css.flagBadge} data-stress-badge='' hidden>200% Text Resize</span>
                  <span class={css.flagBadge} data-dir-badge='' hidden>RTL Reading Order</span>
                </div>
                {children}
              </div>
            </div>
          </main>
        </section>
      </div>

      <button
        type='button'
        class={css.scrim}
        aria-label='Close catalog sidebar'
        onclick={closeBenchDrawer}
      />
    </div>
  )
}
