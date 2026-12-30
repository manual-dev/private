import { DARK_THEMES, LIGHT_THEMES, THEMES } from '#sense'
import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

export type ThemeModeFilter = 'all' | 'dark' | 'light'

function modeHref(mode: ThemeModeFilter, query: string): string {
  const params = new URLSearchParams()
  if (query) {
    params.set('q', query)
  }
  if (mode !== 'all') {
    params.set('mode', mode)
  }
  const qs = params.toString()
  return qs ? `/themes?${qs}` : '/themes'
}

export function Topbar({
  query = '',
  mode = 'all'
}: {
  query?: string
  mode?: ThemeModeFilter
}) {
  return (
    <WindowHeader
      leading={
        <div class={css.topLeft}>
          <Icon
            name='palette'
            size={18}
          />
          <h1 class={css.heading}>Themes</h1>
          <span class={css.countPill}>
            {THEMES.length} palettes · {DARK_THEMES.length} dark ·{' '}
            {LIGHT_THEMES.length} light
          </span>
        </div>
      }
      actions={
        <div class={css.topRight}>
          <form
            method='get'
            action='/themes'
            class={css.searchWrap}
          >
            {mode !== 'all' ? (
              <input
                type='hidden'
                name='mode'
                value={mode}
              />
            ) : null}
            <Icon
              name='magnifying-glass'
              size={14}
            />
            <input
              id='themes-search'
              name='q'
              class={css.search}
              type='search'
              value={query}
              placeholder={`Search ${THEMES.length} themes…`}
              aria-label='Search themes'
              onload={browser.setupTopbar}
            />
          </form>

          <nav
            class={css.seg}
            aria-label='Theme mode'
          >
            <a
              href={modeHref('all', query)}
              class={css.segLink}
              aria-current={mode === 'all' ? 'page' : undefined}
            >
              All
            </a>
            <a
              href={modeHref('dark', query)}
              class={css.segLink}
              aria-current={mode === 'dark' ? 'page' : undefined}
            >
              Dark
            </a>
            <a
              href={modeHref('light', query)}
              class={css.segLink}
              aria-current={mode === 'light' ? 'page' : undefined}
            >
              Light
            </a>
          </nav>
        </div>
      }
    />
  )
}
