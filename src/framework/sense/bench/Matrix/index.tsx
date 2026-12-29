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
    <BenchLayout stories={stories} activePath='/sense/matrix'>
      <div style='display:grid;gap:6px'>
        <h1 style='margin:0;font-size:22px;color:var(--ink)'>Theme Matrix</h1>
        <p style='margin:0;color:var(--ink-2);font-size:13.5px'>
          Curated 8-theme contrast matrix across dark and light surfaces.
        </p>
      </div>
      <div class={css.matrix}>
        {themes.map((theme) => (
          <article key={theme.id} class={css.storyCard}>
            <div style='display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center'>
              <strong style='color:var(--ink);font-size:14px'>{theme.label}</strong>
              <span style='font-family:var(--font-mono);font-size:11px;color:var(--ink-3)'>{theme.mode}</span>
            </div>
            <p style='margin:0;font-size:12px;color:var(--ink-2)'>{theme.origin}</p>
            <a href={`/static/sense/themes/${theme.id}.css`} style='font-size:12px;color:var(--accent-ink)'>
              View stylesheet
            </a>
          </article>
        ))}
      </div>
    </BenchLayout>
  )
}
