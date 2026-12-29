import { THEME_TOKEN_NAMES } from '../../themes/index.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

import tokensJson from '../../tokens.json'

export const route = '/sense/tokens'

export default async function SenseBenchTokens(): Promise<unknown> {
  const stories = await loadAllStories()

  return (
    <BenchLayout stories={stories} activePath='/sense/tokens'>
      <div style='display:grid;gap:6px'>
        <h1 style='margin:0;font-size:22px;color:var(--ink)'>Tokens & Elevation Ladder</h1>
        <p style='margin:0;color:var(--ink-2);font-size:13.5px'>
          Live preview of all 37 theme contract tokens and the DTCG structural specification.
        </p>
      </div>
      <div class={css.swatchGrid}>
        {THEME_TOKEN_NAMES.map((token) => (
          <div key={token} class={css.swatchCard}>
            <div class={css.swatchBlock} style={`background:var(${token})`} />
            <code style='font-size:11.5px;color:var(--ink)'>{token}</code>
          </div>
        ))}
      </div>
      <section class={css.storyCard}>
        <h2 class={css.storyTitle}>tokens.json (DTCG)</h2>
        <pre style='margin:0;overflow:auto;font-size:11.5px;color:var(--ink-2)'>
          {JSON.stringify(tokensJson, null, 2)}
        </pre>
      </section>
    </BenchLayout>
  )
}
