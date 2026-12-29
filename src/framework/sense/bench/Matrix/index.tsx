import { DARK_THEMES, LIGHT_THEMES } from '../../themes/index.ts'
import { applyBenchTheme } from '../browser.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

import type { ThemeDef } from '../../themes/index.ts'

export const route = '/sense/matrix'

function renderThemeCard(theme: ThemeDef): unknown {
  const isDark = theme.mode === 'dark'
  const ink = isDark ? 'rgba(255,255,255,0.78)' : 'rgba(15,15,18,0.72)'
  const inkMuted = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,15,18,0.16)'
  const btnFg = isDark ? '#0e0f12' : '#ffffff'

  return (
    <article key={theme.id} class={css.matrixCard}>
      <div
        class={css.matrixPreview}
        style={`background:${theme.panel};border-color:${inkMuted}`}
      >
        <div class={css.matrixPreviewTop}>
          <span class={css.matrixBar} style={`background:${ink}`} />
          <span class={css.matrixAccentDot} style={`background:${theme.accent}`} />
        </div>
        <div class={css.matrixPreviewFoot}>
          <span
            class={css.matrixMiniBtn}
            style={`background:${theme.accent};color:${btnFg}`}
          >
            Aa
          </span>
          <span class={css.matrixBar} style={`background:${inkMuted};inline-size:88%`} />
        </div>
      </div>

      <div class={css.matrixMeta}>
        <div class={css.matrixHead}>
          <strong class={css.matrixName}>{theme.label}</strong>
          <span class={css.matrixMode}>{theme.origin}</span>
        </div>
        <span class={css.matrixContrast}>{theme.contrast}</span>
      </div>

      <div class={css.matrixActions}>
        <button
          type='button'
          class={css.matrixApplyBtn}
          data-apply-theme={theme.id}
          data-apply-mode={theme.mode}
          data-apply-label={theme.label}
          onclick={applyBenchTheme}
        >
          Apply
        </button>
        <a href={`/static/sense/themes/${theme.id}.css`} class={css.matrixLink}>
          CSS
        </a>
      </div>
    </article>
  )
}

export default async function SenseBenchMatrix(): Promise<unknown> {
  const stories = await loadAllStories()

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense/matrix'
      breadcrumbs={[{ label: 'Theme Matrix' }]}
      wide
    >
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Theme Matrix</h1>
        <p class={css.pageDesc}>
          All {DARK_THEMES.length + LIGHT_THEMES.length} themes ({DARK_THEMES.length} dark, {LIGHT_THEMES.length} light). Click Apply on any theme to switch and persist it across the Studio.
        </p>
      </header>

      <section class={css.specSection}>
        <h2 class={css.sectionTitle}>Dark Themes ({DARK_THEMES.length})</h2>
        <div class={css.matrix}>
          {DARK_THEMES.map(renderThemeCard)}
        </div>
      </section>

      <section class={css.specSection}>
        <h2 class={css.sectionTitle}>Light Themes ({LIGHT_THEMES.length})</h2>
        <div class={css.matrix}>
          {LIGHT_THEMES.map(renderThemeCard)}
        </div>
      </section>
    </BenchLayout>
  )
}
