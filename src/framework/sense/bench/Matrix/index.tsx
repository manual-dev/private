import { THEMES } from '../../themes/index.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

export const route = '/sense/matrix'

const MATRIX_IDS = new Set([
  'espresso',
  'oled',
  'white',
  'newsprint',
  'broadsheet',
  'velvet',
  'indigo',
  'vellum'
])

export default async function SenseBenchMatrix(): Promise<unknown> {
  const stories = await loadAllStories()
  const themes = THEMES.filter((theme) => MATRIX_IDS.has(theme.id))

  return (
    <BenchLayout stories={stories} activePath='/sense/matrix' wide>
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Theme Matrix</h1>
        <p class={css.pageDesc}>
          Curated 8-theme contrast matrix across dark and light surfaces.
        </p>
      </header>
      <div class={css.matrix}>
        {themes.map((theme) => (
          <article key={theme.id} class={css.matrixCard}>
            <div class={css.matrixHead}>
              <strong class={css.matrixName}>{theme.label}</strong>
              <span class={css.matrixMode}>{theme.mode}</span>
            </div>
            <p class={css.matrixOrigin}>{theme.origin}</p>
            <a href={`/static/sense/themes/${theme.id}.css`} class={css.matrixLink}>
              View stylesheet
            </a>
          </article>
        ))}
      </div>
    </BenchLayout>
  )
}
