import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import { DARK_THEMES, LIGHT_THEMES, THEMES } from '../themes.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function Topbar() {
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
          <label class={css.searchWrap}>
            <Icon
              name='magnifying-glass'
              size={14}
            />
            <input
              id='themes-search'
              class={css.search}
              type='search'
              placeholder={`Search ${THEMES.length} themes…`}
              aria-label='Search themes'
              oninput={browser.filterThemes}
              onload={browser.setupTopbar}
            />
          </label>

          <div
            class={css.seg}
            role='radiogroup'
            aria-label='Theme mode'
          >
            <label class={css.segOpt}>
              <input
                type='radio'
                name='themes-mode'
                value='all'
                checked
                onchange={browser.filterThemes}
              />
              <span>All</span>
            </label>
            <label class={css.segOpt}>
              <input
                type='radio'
                name='themes-mode'
                value='dark'
                onchange={browser.filterThemes}
              />
              <span>Dark</span>
            </label>
            <label class={css.segOpt}>
              <input
                type='radio'
                name='themes-mode'
                value='light'
                onchange={browser.filterThemes}
              />
              <span>Light</span>
            </label>
          </div>
        </div>
      }
    />
  )
}
