import * as api from './api.ts'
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

interface StudioAsideProps {
  active: ThemeDef
  glow: boolean
}

export function StudioAside({ active, glow }: StudioAsideProps) {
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
          action={api.setGlow}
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
            class={css.toggleTrack}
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
