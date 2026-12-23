import { Icon } from '#ui'
import { DARK_THEMES, LIGHT_THEMES, THEMES } from './themes.ts'

import type { ThemeDef } from './themes.ts'

function Swatch({ t }: { t: ThemeDef }) {
  const bg = `linear-gradient(135deg, ${t.panel} 52%, ${t.accent} 52%)`
  return (
    <div
      class='tp-item'
      data-tp-mode={t.mode}
      data-tp-q={`${t.label} ${t.id} ${t.origin} ${t.mode}`.toLowerCase()}
    >
      <button
        type='button'
        class='tp-swatch'
        data-tp-pick={t.id}
        aria-pressed='false'
      >
        <span
          class='tp-dot'
          style={`background:${bg}`}
          aria-hidden='true'
        />
        <span class='tp-name'>{t.label}</span>
      </button>
      <button
        type='button'
        class='tp-pin'
        data-tp-pin={t.id}
        aria-pressed='false'
        aria-label={`Favorite ${t.label}`}
        title='Pin favorite'
      >
        ★
      </button>
    </div>
  )
}

export function ThemePicker() {
  return (
    <div
      class='tp-root'
      id='tp-root'
    >
      <button
        type='button'
        class='tp-trigger'
        id='tp-trigger'
        data-rail-label='Theme'
        data-rail-key='T'
        aria-expanded='false'
        aria-controls='tp-panel'
        aria-label='Appearance'
      >
        <Icon
          name='palette'
          size={18}
        />
      </button>

      <div
        class='tp-panel'
        id='tp-panel'
        role='dialog'
        aria-label='Themes'
        hidden
      >
        <header class='tp-head'>
          <div class='tp-title'>
            <strong>Appearance</strong>
            <span>{THEMES.length}</span>
          </div>
          <div class='tp-head-right'>
            <span
              class='tp-contrast'
              id='tp-contrast'
            >
              AAA
            </span>
            <button
              type='button'
              class='tp-shuffle'
              id='tp-shuffle'
            >
              Shuffle
            </button>
          </div>
        </header>

        <div class='tp-tools'>
          <input
            id='tp-search'
            class='tp-search'
            type='search'
            placeholder={`Search ${THEMES.length} themes…`}
            aria-label='Search themes'
          />
          <div
            class='tp-seg'
            role='tablist'
            aria-label='Theme mode'
          >
            <button
              type='button'
              data-tp-filter='all'
              data-active='true'
            >
              All ({THEMES.length})
            </button>
            <button
              type='button'
              data-tp-filter='dark'
            >
              Dark ({DARK_THEMES.length})
            </button>
            <button
              type='button'
              data-tp-filter='light'
            >
              Light ({LIGHT_THEMES.length})
            </button>
          </div>
        </div>

        <div class='tp-scroll'>
          <section
            class='tp-group'
            id='tp-fav-group'
            hidden
          >
            <span class='tp-label'>Favorites</span>
            <div
              class='tp-grid'
              id='tp-fav-grid'
            />
          </section>

          <section
            class='tp-group'
            data-tp-section='dark'
          >
            <span class='tp-label'>Dark ({DARK_THEMES.length})</span>
            <div class='tp-grid'>
              {DARK_THEMES.map((t) => (
                <Swatch t={t} />
              ))}
            </div>
          </section>

          <section
            class='tp-group'
            data-tp-section='light'
          >
            <span class='tp-label'>
              Light ({LIGHT_THEMES.length})
            </span>
            <div class='tp-grid'>
              {LIGHT_THEMES.map((t) => (
                <Swatch t={t} />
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
          <label class='tp-glow'>
            <span>Soft backdrop glow</span>
            <input
              type='checkbox'
              id='tp-glow-toggle'
              checked
            />
          </label>
        </footer>
      </div>
    </div>
  )
}

export default ThemePicker
