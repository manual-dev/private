import { getContext } from '#context'
import { Form, Head, Icon } from '#ui'
import { setGlow, setTheme, toggleFavorite } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'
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
      class={css.item}
      data-mode={t.mode}
    >
      <Form
        action={setTheme}
        class={css.pickForm}
      >
        <button
          type='submit'
          name='theme'
          value={t.id}
          class={css.swatch}
          aria-pressed={active ? 'true' : 'false'}
        >
          <span
            class={css.dot}
            style={`background:${bg}`}
            aria-hidden='true'
          />
          <span class={css.name}>{t.label}</span>
        </button>
      </Form>
      <Form
        action={toggleFavorite}
        class={css.pinForm}
      >
        <button
          type='submit'
          name='theme'
          value={t.id}
          class={css.pin}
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
    <div class={css.root}>
      <Head>
        <link
          id='theme-stylesheet'
          rel='stylesheet'
          href={themeStylesheetHref(active.id)}
        />
      </Head>

      <button
        type='button'
        class={css.trigger}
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
        class={css.panel}
        id='tp-panel'
        popover='auto'
        data-open={pickerOpen ? '' : undefined}
        role='dialog'
        aria-label='Themes'
        ontoggle={browser.syncPanelToggle}
      >
        <header class={css.head}>
          <div class={css.title}>
            <strong>Appearance</strong>
            <span>{THEMES.length}</span>
          </div>
          <span class={css.contrast}>{active.contrast}</span>
        </header>

        <div class={css.tools}>
          <input
            class={css.search}
            type='search'
            placeholder={`Search ${THEMES.length} themes…`}
            aria-label='Search themes'
            oninput={browser.filterThemes}
          />
          <div
            class={css.seg}
            role='radiogroup'
            aria-label='Theme mode'
          >
            <label class={css.segOpt}>
              <input
                type='radio'
                name='tp-mode'
                value='all'
                checked
                onchange={browser.filterThemes}
              />
              <span>All ({THEMES.length})</span>
            </label>
            <label class={css.segOpt}>
              <input
                type='radio'
                name='tp-mode'
                value='dark'
                onchange={browser.filterThemes}
              />
              <span>Dark ({DARK_THEMES.length})</span>
            </label>
            <label class={css.segOpt}>
              <input
                type='radio'
                name='tp-mode'
                value='light'
                onchange={browser.filterThemes}
              />
              <span>Light ({LIGHT_THEMES.length})</span>
            </label>
          </div>
        </div>

        <div
          class={css.scroll}
          onscroll={browser.scheduleScrollSave}
          onscrollend={browser.persistScrollNow}
        >
          <section
            class={css.group}
            data-group='fav'
            hidden={favorites.length === 0}
          >
            <span class={css.label}>Favorites</span>
            <div class={css.grid}>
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
            class={css.group}
            data-group='dark'
          >
            <span class={css.label}>Dark ({DARK_THEMES.length})</span>
            <div class={css.grid}>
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
            class={css.group}
            data-group='light'
          >
            <span class={css.label}>
              Light ({LIGHT_THEMES.length})
            </span>
            <div class={css.grid}>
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
            class={css.empty}
            data-empty='true'
            hidden
          >
            No matching themes.
          </p>
        </div>

        <footer class={css.foot}>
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
              class={css.glow}
            >
              <span>Soft backdrop glow</span>
              <span
                class={css.switch}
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
