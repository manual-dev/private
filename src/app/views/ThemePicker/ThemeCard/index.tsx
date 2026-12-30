import { Card } from '#sense'
import { Icon } from '#ui'
import { setTheme, toggleFavorite } from './api.ts'
import * as css from './style.css'

interface ThemeDef {
  id: string
  label: string
  mode: 'light' | 'dark'
  origin: string
  contrast: string
  panel: string
  accent: string
}

interface ThemeCardProps {
  t: ThemeDef
  active: boolean
  fav: boolean
}

export function ThemeCard({ t, active, fav }: ThemeCardProps) {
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
    <Card
      article
      interactive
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
    </Card>
  )
}
