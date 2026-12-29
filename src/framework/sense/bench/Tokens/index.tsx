import { THEME_TOKEN_NAMES } from '../../themes/index.ts'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

import tokensJson from '../../tokens.json'

export const route = '/sense/tokens'

export default async function SenseBenchTokens(): Promise<unknown> {
  const stories = await loadAllStories()

  return (
    <BenchLayout stories={stories} activePath='/sense/tokens' wide>
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Tokens & Elevation Ladder</h1>
        <p class={css.pageDesc}>
          Live preview of all 37 theme contract tokens and the DTCG structural specification.
        </p>
      </header>
      <div class={css.swatchGrid}>
        {THEME_TOKEN_NAMES.map((token) => (
          <div key={token} class={css.swatchCard}>
            <div class={css.swatchBlock} style={`background:var(${token})`} />
            <code class={css.swatchName}>{token}</code>
          </div>
        ))}
      </div>
      <section class={css.specSection}>
        <h2 class={css.storyTitle}>tokens.json (DTCG)</h2>
        <pre class={css.codeDump}>
          {JSON.stringify(tokensJson, null, 2)}
        </pre>
      </section>
    </BenchLayout>
  )
}
