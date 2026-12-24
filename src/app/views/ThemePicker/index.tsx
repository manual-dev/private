import { getContext } from '#context'
import { Form, Head, Icon } from '#ui'
import { setGlow, setTheme, toggleFavorite } from './api.ts'
import * as browser from './browser.ts'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  THEMES,
  readThemePreferences,
  themeStylesheetHref
} from './themes.ts'
import * as railBrowser from '../Rail/browser.ts'

import type { ThemeDef } from './themes.ts'

function Swatch({
  t,
  active,
  fav
}: {
  t: ThemeDef
  active: boolean
  fav: boolean
}) {
  const bg = `linear-gradient(135deg, ${t.panel} 52%, ${t.accent} 52%)`

  return (
    <div
      class='tp-item'
      data-mode={t.mode}
    >
      <Form
        action={setTheme}
        class='tp-pick-form'
      >
        <button
          type='submit'
          name='theme'
          value={t.id}
          class='tp-swatch'
          aria-pressed={active ? 'true' : 'false'}
        >
          <span
            class='tp-dot'
            style={`background:${bg}`}
            aria-hidden='true'
          />
          <span class='tp-name'>{t.label}</span>
        </button>
      </Form>
      <Form
        action={toggleFavorite}
        class='tp-pin-form'
      >
        <button
          type='submit'
          name='theme'
          value={t.id}
          class='tp-pin'
          aria-pressed={fav ? 'true' : 'false'}
          aria-label={`${fav ? 'Unfavorite' : 'Favorite'} ${t.label}`}
          title='Pin favorite'
        >
          ★
        </button>
      </Form>
    </div>
  )
}

export function ThemePicker() {
  const { request, ui } = getContext()
  const cookie = request.headers.get('cookie') ?? ''
  const { active, favorites, glow } = readThemePreferences(cookie)
  const favIds = new Set(favorites.map((t) => t.id))
  const pickerOpen = ui.themePickerOpen === true

  return (
    <div class='tp-root'>
      <Head>
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href={themeStylesheetHref(active.id)}
        />
      </Head>

      <button
        type='button'
        class='tp-trigger'
        popovertarget='tp-panel'
        data-rail-label='Theme'
        data-rail-key='T'
        aria-label='Appearance'
        onpointerover={railBrowser.showTooltip}
        onpointerout={railBrowser.hideTooltip}
        onfocus={railBrowser.showTooltip}
        onblur={railBrowser.hideTooltip}
      >
        <Icon
          name='palette'
          size={18}
        />
      </button>

      <div
        class='tp-panel'
        id='tp-panel'
        popover='auto'
        data-open={pickerOpen ? '' : undefined}
        role='dialog'
        aria-label='Themes'
        ontoggle={browser.syncPanelToggle}
      >
        <header class='tp-head'>
          <div class='tp-title'>
            <strong>Appearance</strong>
            <span>{THEMES.length}</span>
          </div>
          <span class='tp-contrast'>{active.contrast}</span>
        </header>

        <div class='tp-tools'>
          <input
            class='tp-search'
            type='search'
            placeholder={`Search ${THEMES.length} themes…`}
            aria-label='Search themes'
            oninput={browser.filterThemes}
          />
          <div
            class='tp-seg'
            role='radiogroup'
            aria-label='Theme mode'
          >
            <label class='tp-seg-opt'>
              <input
                type='radio'
                name='tp-mode'
                value='all'
                id='tp-mode-all'
                checked
                onchange={browser.filterThemes}
              />
              <span>All ({THEMES.length})</span>
            </label>
            <label class='tp-seg-opt'>
              <input
                type='radio'
                name='tp-mode'
                value='dark'
                id='tp-mode-dark'
                onchange={browser.filterThemes}
              />
              <span>Dark ({DARK_THEMES.length})</span>
            </label>
            <label class='tp-seg-opt'>
              <input
                type='radio'
                name='tp-mode'
                value='light'
                id='tp-mode-light'
                onchange={browser.filterThemes}
              />
              <span>Light ({LIGHT_THEMES.length})</span>
            </label>
          </div>
        </div>

        <div
          class='tp-scroll'
          onscroll={browser.scheduleScrollSave}
          onscrollend={browser.persistScrollNow}
        >
          <section
            class='tp-group'
            id='tp-fav-group'
            hidden={favorites.length === 0}
          >
            <span class='tp-label'>Favorites</span>
            <div class='tp-grid'>
              {favorites.map((t) => (
                <Swatch
                  t={t}
                  active={t.id === active.id}
                  fav
                />
              ))}
            </div>
          </section>

          <section
            class='tp-group'
            id='tp-dark-group'
          >
            <span class='tp-label'>Dark ({DARK_THEMES.length})</span>
            <div class='tp-grid'>
              {DARK_THEMES.map((t) => (
                <Swatch
                  t={t}
                  active={t.id === active.id}
                  fav={favIds.has(t.id)}
                />
              ))}
            </div>
          </section>

          <section
            class='tp-group'
            id='tp-light-group'
          >
            <span class='tp-label'>
              Light ({LIGHT_THEMES.length})
            </span>
            <div class='tp-grid'>
              {LIGHT_THEMES.map((t) => (
                <Swatch
                  t={t}
                  active={t.id === active.id}
                  fav={favIds.has(t.id)}
                />
              ))}
            </div>
          </section>

          <p
            class='tp-empty'
            id='tp-empty'
            hidden
          >
            No matching themes.
          </p>
        </div>

        <footer class='tp-foot'>
          <Form action={setGlow}>
            <input
              type='hidden'
              name='glow'
              value={glow ? 'false' : 'true'}
            />
            <button
              type='submit'
              role='switch'
              aria-checked={glow ? 'true' : 'false'}
              class='tp-glow'
            >
              <span>Soft backdrop glow</span>
              <span
                class='tp-switch'
                aria-hidden='true'
              />
            </button>
          </Form>
        </footer>
      </div>
    </div>
  )
}

export default ThemePicker
