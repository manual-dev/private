import * as browser from './browser.ts'
import { groupStories } from './catalog.ts'
import './swatches.css'
import './stories.css'
import * as css from './style.css'
import { Shell } from '../Shell/index.tsx'
import {
  Window,
  WindowHeader,
  WindowSidebar
} from '../Window/index.tsx'
import { getContext } from '#context'
import { Head, Icon } from '#ui'
import { Breadcrumb } from '../../../framework/sense/Breadcrumb/index.tsx'
import { NavGroup, NavItem, PaneNav } from '../../../framework/sense/PaneNav/index.tsx'
import { SearchPill } from '../../../framework/sense/SearchPill/index.tsx'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  readThemePreferences
} from '../../../framework/sense/themes/index.ts'

import type { LoadedStory } from './catalog.ts'
import type { BreadcrumbItem } from '../../../framework/sense/Breadcrumb/index.tsx'
import type { ThemeDef } from '../../../framework/sense/themes/index.ts'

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

function renderNavItemBadge(item: LoadedStory): unknown {
  if (item.meta.status === 'draft') {
    return (
      <span
        class={css.draftDot}
        title='draft'
      />
    )
  }
  if (item.subparts.length > 0) {
    return (
      <span
        class={css.subpartBadge}
        title={`${item.subparts.length} co-located parts`}
      >
        +{item.subparts.length}
      </span>
    )
  }
  return undefined
}

function renderThemeSwatchOption(
  theme: ThemeDef,
  activeId: string
): unknown {
  const isActive = theme.id === activeId

  return (
    <button
      key={theme.id}
      type='button'
      class={css.themeOption}
      data-apply-theme={theme.id}
      data-apply-mode={theme.mode}
      data-apply-label={theme.label}
      data-active={String(isActive)}
      aria-pressed={String(isActive)}
      onclick={browser.applyBenchTheme}
    >
      <span
        class={css.themeSwatchPair}
        aria-hidden='true'
      >
        <span
          class={css.swatchPanel}
          data-swatch-panel={theme.id}
        />
        <span
          class={css.swatchAccent}
          data-swatch-accent={theme.id}
        />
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
  const totalThemes = DARK_THEMES.length + LIGHT_THEMES.length

  const crumbItems: BreadcrumbItem[] = [
    {
      label: 'Sense',
      href: activePath === '/sense' ? undefined : '/sense'
    },
    ...(breadcrumbs ?? []).map((item) => ({
      label: item.label,
      href: item.href
    }))
  ]

  const sidebar = (
    <WindowSidebar
      label='Sense catalog'
      title='Sense'
      count={`${stories.length}`}
      controls={
        <SearchPill
          id='bench-search'
          placeholder='Filter primitives…'
          ariaLabel='Filter Sense components'
          oninput={browser.filterBenchNav}
          trailing={
            <kbd
              class={css.searchHint}
              aria-hidden='true'
            >
              /
            </kbd>
          }
        />
      }
      footer={
        <a
          href='/'
          class={css.appBackLink}
        >
          <Icon
            name='arrow-left'
            size={13}
          />
          <span>Back to app</span>
        </a>
      }
    >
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
                  badge={renderNavItemBadge(item)}
                >
                  {item.meta.title}
                </NavItem>
              )
            })}
          </NavGroup>
        ))}
      </PaneNav>
    </WindowSidebar>
  )

  const header = (
    <WindowHeader
      leading={<Breadcrumb items={crumbItems} />}
      actions={
        <div class={css.barEnd}>
          <div
            class={css.dirSwitch}
            role='group'
            aria-label='Reading direction'
          >
            <button
              type='button'
              class={css.dirBtn}
              data-dir-value='ltr'
              data-active='true'
              aria-pressed='true'
              onclick={browser.setBenchDir}
            >
              LTR
            </button>
            <button
              type='button'
              class={css.dirBtn}
              data-dir-value='rtl'
              data-active='false'
              aria-pressed='false'
              onclick={browser.setBenchDir}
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
            onclick={browser.toggleBenchGlow}
          >
            <span
              class={css.glowOrb}
              aria-hidden='true'
            />
            <span>Glow</span>
          </button>

          <button
            type='button'
            class={css.themeTrigger}
            popovertarget='bench-theme-popover'
            aria-haspopup='true'
            aria-controls='bench-theme-popover'
          >
            <span
              class={css.themeSwatchPair}
              aria-hidden='true'
            >
              <span
                class={css.swatchPanel}
                data-theme-panel-dot=''
                data-swatch-panel={prefs.active.id}
              />
              <span
                class={css.swatchAccent}
                data-theme-accent-dot=''
                data-swatch-accent={prefs.active.id}
              />
            </span>
            <span
              class={css.themeTriggerLabel}
              data-theme-label=''
            >
              {prefs.active.label}
            </span>
            <span
              class={css.themeTriggerMode}
              data-theme-mode=''
            >
              {prefs.active.mode}
            </span>
            <Icon
              name='caret-down'
              size={12}
            />
          </button>

          <div
            id='bench-theme-popover'
            popover='auto'
            class={css.themePopover}
            aria-label='Choose theme'
          >
            <div class={css.themePopHead}>
              <span class={css.themePopTitle}>
                Themes ({totalThemes})
              </span>
              <a
                href='/sense/matrix'
                class={css.themePopLink}
              >
                Full matrix →
              </a>
            </div>
            <div class={css.themePopScroll}>
              <div class={css.themePopSection}>
                <span class={css.themePopLabel}>
                  Dark · {DARK_THEMES.length}
                </span>
                <div class={css.themePopGrid}>
                  {DARK_THEMES.map((theme) =>
                    renderThemeSwatchOption(theme, prefs.active.id)
                  )}
                </div>
              </div>
              <div class={css.themePopSection}>
                <span class={css.themePopLabel}>
                  Light · {LIGHT_THEMES.length}
                </span>
                <div class={css.themePopGrid}>
                  {LIGHT_THEMES.map((theme) =>
                    renderThemeSwatchOption(theme, prefs.active.id)
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    />
  )

  return (
    <Shell dock={false}>
      <Head>
        <title>Sense Studio</title>
      </Head>
      <Window
        sidebar={sidebar}
        header={header}
      >
        <div
          id='bench-env'
          class={css.env}
          data-layer='2'
          data-stress='false'
          data-dir='ltr'
        >
          <div
            id='bench-stage'
            data-bench-stage-frame=''
            data-viewport='100%'
            data-constrained='false'
            class={css.stage}
            data-wide={wide ? 'true' : undefined}
          >
            <div
              class={css.stageFlags}
              data-stage-flags=''
              hidden
            >
              <span
                class={css.flagBadge}
                data-viewport-badge=''
                hidden
              >
                Full
              </span>
              <span
                class={css.flagBadge}
                data-stress-badge=''
                hidden
              >
                200% Text Resize
              </span>
              <span
                class={css.flagBadge}
                data-dir-badge=''
                hidden
              >
                RTL Reading Order
              </span>
            </div>
            {children}
          </div>
        </div>
      </Window>
    </Shell>
  )
}
