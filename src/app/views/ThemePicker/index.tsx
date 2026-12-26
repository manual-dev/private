import { getContext } from '#context'
import { Head, Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import { setGlow, setTheme, toggleFavorite } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'
import {
  DARK_THEMES,
  LIGHT_THEMES,
  THEMES,
  readThemePreferences
} from './themes.ts'

import type { ThemeDef } from './themes.ts'

export const route = '/themes'

const TOKEN_SWATCHES = [
  { label: 'bg', varName: '--bg' },
  { label: 'panel', varName: '--panel-bg' },
  { label: 'surface', varName: '--surface' },
  { label: 'ink', varName: '--ink' },
  { label: 'accent', varName: '--accent' },
  { label: 'done', varName: '--done' },
  { label: 'warn', varName: '--warn' },
  { label: 'del', varName: '--del' }
] as const

function ThemeCard({
  t,
  active,
  fav
}: {
  t: ThemeDef
  active: boolean
  fav: boolean
}) {
  const isDark = t.mode === 'dark'
  const lineColor = isDark
    ? 'rgba(255,255,255,0.18)'
    : 'rgba(15,15,20,0.16)'
  const mutedLine = isDark
    ? 'rgba(255,255,255,0.10)'
    : 'rgba(15,15,20,0.09)'
  const frameBg = isDark
    ? `color-mix(in srgb, ${t.panel} 88%, #000)`
    : `color-mix(in srgb, ${t.panel} 94%, #000)`

  return (
    <article
      class={css.card}
      data-mode={t.mode}
      data-active={active ? 'true' : undefined}
      data-search={`${t.label} ${t.origin} ${t.mode} ${t.contrast}`.toLowerCase()}
    >
      <button
        action={setTheme}
        data={{ theme: t.id }}
        class={css.cardBtn}
        aria-pressed={active ? 'true' : 'false'}
        aria-label={`Apply ${t.label} theme`}
      >
        <div
          class={css.preview}
          style={`background:${frameBg}`}
          aria-hidden='true'
        >
          <div
            class={css.miniRail}
            style={`background:${t.panel};border-color:${mutedLine}`}
          >
            <span
              class={css.miniDot}
              style={`background:${t.accent}`}
            />
            <span
              class={css.miniPip}
              style={`background:${mutedLine}`}
            />
            <span
              class={css.miniPip}
              style={`background:${mutedLine}`}
            />
          </div>
          <div
            class={css.miniMain}
            style={`background:${t.panel};border-color:${mutedLine}`}
          >
            <div class={css.miniBar}>
              <span
                class={css.miniTitle}
                style={`background:${lineColor}`}
              />
              <span
                class={css.miniPill}
                style={`background:${t.accent}`}
              />
            </div>
            <div class={css.miniBody}>
              <span
                class={css.miniLine}
                style={`background:${lineColor};width:72%`}
              />
              <span
                class={css.miniLine}
                style={`background:${mutedLine};width:54%`}
              />
              <div class={css.miniChipRow}>
                <span
                  class={css.miniChip}
                  style={`background:color-mix(in srgb, ${t.accent} 24%, transparent);border-color:color-mix(in srgb, ${t.accent} 45%, transparent)`}
                />
                <span
                  class={css.miniChip}
                  style={`background:${mutedLine}`}
                />
              </div>
            </div>
          </div>
        </div>

        <div class={css.cardMeta}>
          <div class={css.cardTitleRow}>
            <span
              class={css.swatchDot}
              style={`background:linear-gradient(135deg, ${t.panel} 48%, ${t.accent} 48%)`}
              aria-hidden='true'
            />
            <span class={css.cardName}>{t.label}</span>
            {active ? (
              <span class={css.activeTag}>
                <Icon
                  name='check'
                  size={12}
                />
              </span>
            ) : null}
          </div>
          <div class={css.cardSub}>
            <span class={css.origin}>{t.origin}</span>
            <span class={css.contrast}>{t.contrast}</span>
          </div>
        </div>
      </button>

      <button
        action={toggleFavorite}
        data={{ theme: t.id }}
        class={css.pin}
        aria-pressed={fav ? 'true' : 'false'}
        aria-label={`${fav ? 'Unfavorite' : 'Favorite'} ${t.label}`}
        title={fav ? 'Remove from favorites' : 'Pin to favorites'}
      >
        <Icon
          name='star'
          weight={fav ? 'fill' : 'regular'}
          size={13}
        />
      </button>
    </article>
  )
}

function StudioAside({
  active,
  glow
}: {
  active: ThemeDef
  glow: boolean
}) {
  return (
    <div class={css.aside}>
      <section class={css.spot}>
        <div class={css.spotHead}>
          <span
            class={css.spotOrb}
            style={`background:linear-gradient(135deg, ${active.panel} 42%, ${active.accent} 42%)`}
            aria-hidden='true'
          />
          <div class={css.spotText}>
            <strong class={css.spotName}>{active.label}</strong>
            <span class={css.spotSub}>
              {active.mode} · {active.origin}
            </span>
          </div>
        </div>
        <div class={css.spotStats}>
          <span class={css.statPill}>{active.contrast}</span>
          <span class={css.statPill}>{active.id}</span>
        </div>
      </section>

      <section class={css.asideSection}>
        <h3 class={css.sectionLabel}>Palette Tokens</h3>
        <div class={css.tokenGrid}>
          {TOKEN_SWATCHES.map((tok) => (
            <div class={css.token}>
              <span
                class={css.tokenChip}
                style={`background:var(${tok.varName})`}
                aria-hidden='true'
              />
              <span class={css.tokenName}>{tok.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section class={css.asideSection}>
        <h3 class={css.sectionLabel}>Live Preview</h3>
        <div class={css.specimen}>
          <div class={css.specHead}>
            <strong>Readable contrast</strong>
            <span class={css.specBadge}>Active</span>
          </div>
          <p class={css.specCopy}>
            Surfaces, borders, typography, and controls update live
            from the inlined theme stylesheet.
          </p>
          <div class={css.specActions}>
            <span class={css.specBtnPrimary}>Primary</span>
            <span class={css.specBtnGhost}>Secondary</span>
          </div>
          <div class={css.specStatuses}>
            <span class={css.statusDone}>Done</span>
            <span class={css.statusWarn}>Warn</span>
            <span class={css.statusDel}>Error</span>
          </div>
          <div class={css.specCode}>
            <code>--accent: {active.accent}</code>
          </div>
        </div>
      </section>

      <section class={css.asideSection}>
        <h3 class={css.sectionLabel}>Preferences</h3>
        <button
          action={setGlow}
          data={{ glow: glow ? 'false' : 'true' }}
          role='switch'
          aria-checked={glow ? 'true' : 'false'}
          class={css.glowRow}
        >
          <span class={css.glowText}>
            <strong>Soft backdrop glow</strong>
            <span>Ambient radial lighting behind panels</span>
          </span>
          <span
            class={css.switch}
            aria-hidden='true'
          />
        </button>
      </section>

      <p class={css.hint}>
        Press <kbd>/</kbd> to search themes. Changes save to your
        browser cookie and apply immediately.
      </p>
    </div>
  )
}

export default function ThemesView() {
  const { request } = getContext()
  const cookie = request.headers.get('cookie') ?? ''
  const { active, favorites, glow } = readThemePreferences(cookie)
  const favIds = new Set(favorites.map((t) => t.id))

  const topbar = (
    <div class={css.topbar}>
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
    </div>
  )

  return (
    <Shell>
      <Head>
        <title>Themes · dforum</title>
      </Head>
      <Window
        topbar={topbar}
        asideHead={<span class={css.asideTitle}>Inspector</span>}
        aside={
          <StudioAside
            active={active}
            glow={glow}
          />
        }
      >
        <div
          class={css.gallery}
          id='themes-gallery'
        >
          <section
            class={css.group}
            data-group='fav'
            hidden={favorites.length === 0}
          >
            <div class={css.groupHead}>
              <h2>Favorites</h2>
              <span>{favorites.length}</span>
            </div>
            <div class={css.grid}>
              {favorites.map((t) => (
                <ThemeCard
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
            <div class={css.groupHead}>
              <h2>Dark</h2>
              <span>{DARK_THEMES.length}</span>
            </div>
            <div class={css.grid}>
              {DARK_THEMES.map((t) => (
                <ThemeCard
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
            <div class={css.groupHead}>
              <h2>Light</h2>
              <span>{LIGHT_THEMES.length}</span>
            </div>
            <div class={css.grid}>
              {LIGHT_THEMES.map((t) => (
                <ThemeCard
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
            No themes match your search.
          </p>
        </div>
      </Window>
    </Shell>
  )
}
