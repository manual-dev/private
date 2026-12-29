import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

import tokensJson from '../../tokens.json'

export const route = '/sense/tokens'

const TOKEN_GROUPS = [
  {
    title: 'Surfaces & Elevation',
    tokens: ['--bg', '--pane-tint', '--panel-bg', '--panel-solid', '--surface', '--surface-foot', '--row-hover', '--chip', '--input-well']
  },
  {
    title: 'Borders & Depth',
    tokens: ['--line', '--line-soft', '--line-strong', '--rim', '--shadow-panel']
  },
  {
    title: 'Ink Hierarchy',
    tokens: ['--ink', '--ink-2', '--ink-3']
  },
  {
    title: 'Accent & Controls',
    tokens: ['--accent', '--accent-soft', '--accent-ring', '--btn-bg', '--btn-fg', '--btn-rim']
  },
  {
    title: 'Semantic Status',
    tokens: ['--done', '--done-soft', '--warn', '--warn-soft', '--del', '--del-soft', '--live']
  },
  {
    title: 'Code, Scrollbars & Atmosphere',
    tokens: ['--code-bg', '--code-bar', '--code-ink', '--code-muted', '--scroll-thumb', '--scroll-thumb-hover', '--ambient']
  }
] as const

export default async function SenseBenchTokens(): Promise<unknown> {
  const stories = await loadAllStories()

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense/tokens'
      breadcrumbs={[{ label: 'Tokens & Elevation' }]}
      wide
    >
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Tokens & Elevation Ladder</h1>
        <p class={css.pageDesc}>
          Nested surface progression from Layer 0 through Layer 4, plus the full 37-token theme contract rendered live under the active theme.
        </p>
      </header>

      <section class={css.specSection}>
        <h2 class={css.sectionTitle}>Elevation Ladder (L0 → L4)</h2>
        <div class={css.ladder}>
          <div class={css.ladderHead}>
            <span>Layer 0 · --layer-0 (--bg)</span>
            <span class={css.ladderSub}>Application canvas</span>
          </div>
          <div class={`${css.ladderStep} ${css.ladderL1}`}>
            <div class={css.ladderHead}>
              <span>Layer 1 · --layer-1 (--pane-tint)</span>
              <span class={css.ladderSub}>Sidebars & rails</span>
            </div>
            <div class={`${css.ladderStep} ${css.ladderL2}`}>
              <div class={css.ladderHead}>
                <span>Layer 2 · --layer-2 (--panel-bg)</span>
                <span class={css.ladderSub}>Primary cards & panels</span>
              </div>
              <div class={`${css.ladderStep} ${css.ladderL3}`}>
                <div class={css.ladderHead}>
                  <span>Layer 3 · --layer-3 (--surface)</span>
                  <span class={css.ladderSub}>Popovers, raised rows & controls</span>
                </div>
                <div class={`${css.ladderStep} ${css.ladderL4}`}>
                  <div class={css.ladderHead}>
                    <span>Layer 4 · --layer-4 (--surface-foot)</span>
                    <span class={css.ladderSub}>Toolbars, footers & active chrome</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {TOKEN_GROUPS.map((group) => (
        <section key={group.title} class={css.specSection}>
          <h2 class={css.sectionTitle}>{group.title} ({group.tokens.length})</h2>
          <div class={css.swatchGrid}>
            {group.tokens.map((token) => (
              <div key={token} class={css.swatchCard}>
                <div
                  class={css.swatchBlock}
                  style={
                    token === '--shadow-panel'
                      ? 'background:var(--panel-bg);box-shadow:var(--shadow-panel)'
                      : token === '--rim'
                        ? 'background:var(--surface);box-shadow:var(--rim)'
                        : `background:var(${token})`
                  }
                />
                <code class={css.swatchName}>{token}</code>
              </div>
            ))}
          </div>
        </section>
      ))}

      <details class={css.detailsBox}>
        <summary class={css.detailsSummary}>tokens.json (DTCG specification)</summary>
        <pre class={css.codeDump}>
          <code>{JSON.stringify(tokensJson, null, 2)}</code>
        </pre>
      </details>
    </BenchLayout>
  )
}
