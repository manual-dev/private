import * as css from './style.css'
import { Badge } from '../../../../framework/sense/Badge/index.tsx'
import { Button } from '../../../../framework/sense/Button/index.tsx'
import { Card } from '../../../../framework/sense/Card/index.tsx'
import { Eyebrow } from '../../../../framework/sense/Eyebrow/index.tsx'
import { Heading } from '../../../../framework/sense/Heading/index.tsx'
import { InlineCode } from '../../../../framework/sense/InlineCode/index.tsx'
import { Lead } from '../../../../framework/sense/Lead/index.tsx'
import { Text } from '../../../../framework/sense/Text/index.tsx'
import tokensJson from '../../../../framework/sense/tokens.json'
import { loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'

export const route = '/sense/tokens'

const TOKEN_GROUPS = [
  {
    title: 'Surfaces & Elevation',
    tokens: [
      '--bg',
      '--pane-tint',
      '--panel-bg',
      '--panel-solid',
      '--surface',
      '--surface-foot',
      '--row-hover',
      '--chip',
      '--input-well'
    ]
  },
  {
    title: 'Borders & Depth',
    tokens: [
      '--line',
      '--line-soft',
      '--line-strong',
      '--rim',
      '--shadow-panel'
    ]
  },
  {
    title: 'Ink Hierarchy',
    tokens: ['--ink', '--ink-2', '--ink-3', '--accent-ink']
  },
  {
    title: 'Accent & Controls',
    tokens: [
      '--accent',
      '--accent-soft',
      '--accent-ring',
      '--btn-bg',
      '--btn-fg',
      '--btn-rim',
      '--bar-bg'
    ]
  },
  {
    title: 'Semantic Status',
    tokens: [
      '--done',
      '--done-soft',
      '--warn',
      '--warn-soft',
      '--del',
      '--del-soft',
      '--live'
    ]
  },
  {
    title: 'Code, Scrollbars & Atmosphere',
    tokens: [
      '--code-bg',
      '--code-bar',
      '--code-ink',
      '--code-muted',
      '--scroll-thumb',
      '--scroll-thumb-hover',
      '--ambient'
    ]
  }
] as const

export default async function SenseBenchTokens(): Promise<unknown> {
  const stories = await loadAllStories()

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense/tokens'
      breadcrumbs={[{ label: 'Tokens & Layers' }]}
      wide
    >
      <header class={css.head}>
        <Eyebrow accent>Token Architecture</Eyebrow>
        <Heading
          as='h1'
          xxl
        >
          Tokens, Layers & Atmosphere
        </Heading>
        <Lead>
          Nested surface progression from L0 through L4, live Glow
          atmosphere and RTL reading-order specimens, plus the full
          37-token theme contract and derived semantic aliases.
        </Lead>
      </header>

      <section class={css.section}>
        <Heading
          as='h2'
          md
        >
          Elevation Ladder (L0 → L4)
        </Heading>
        <div class={css.ladder}>
          <div class={css.ladderHead}>
            <span>
              L0 · <InlineCode>--layer-0</InlineCode> (
              <InlineCode>--bg</InlineCode>)
            </span>
            <span class={css.ladderSub}>Application canvas</span>
          </div>
          <div
            class={css.ladderStep}
            data-layer='1'
          >
            <div class={css.ladderHead}>
              <span>
                L1 · <InlineCode>--layer-1</InlineCode> (
                <InlineCode>--pane-tint</InlineCode>)
              </span>
              <span class={css.ladderSub}>Sidebars & rails</span>
            </div>
            <div
              class={css.ladderStep}
              data-layer='2'
            >
              <div class={css.ladderHead}>
                <span>
                  L2 · <InlineCode>--layer-2</InlineCode> (
                  <InlineCode>--panel-bg</InlineCode>)
                </span>
                <span class={css.ladderSub}>
                  Primary cards & app windows
                </span>
              </div>
              <div
                class={css.ladderStep}
                data-layer='3'
              >
                <div class={css.ladderHead}>
                  <span>
                    L3 · <InlineCode>--layer-3</InlineCode> (
                    <InlineCode>--surface</InlineCode>)
                  </span>
                  <span class={css.ladderSub}>
                    Popovers, raised rows & controls
                  </span>
                </div>
                <div
                  class={css.ladderStep}
                  data-layer='4'
                >
                  <div class={css.ladderHead}>
                    <span>
                      L4 · <InlineCode>--layer-4</InlineCode> (
                      <InlineCode>--surface-foot</InlineCode>)
                    </span>
                    <span class={css.ladderSub}>
                      Toolbars, footers & active chrome
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class={css.demoGrid}>
        <Card
          raised
          padMd
          class={css.demoCard}
        >
          <div class={css.demoHead}>
            <Heading
              as='h3'
              sm
            >
              Atmosphere & Glow
            </Heading>
            <Badge accent>--ambient</Badge>
          </div>
          <div class={css.glowPreview}>
            <div class={css.glowSample} />
            <div class={css.glowCopy}>
              <Text sm>
                Toggle Glow in the top header bar to see ambient
                radial lighting wash across the framed window and
                specimen surfaces.
              </Text>
            </div>
          </div>
        </Card>

        <Card
          raised
          padMd
          class={css.demoCard}
        >
          <div class={css.demoHead}>
            <Heading
              as='h3'
              sm
            >
              Logical Properties & RTL
            </Heading>
            <Badge neutral>dir=&quot;rtl&quot;</Badge>
          </div>
          <div
            class={css.rtlPreview}
            data-bench-canvas=''
            dir='ltr'
          >
            <div class={css.rtlRow}>
              <Badge done>Active</Badge>
              <Text
                as='span'
                sm
              >
                Start-aligned content mirrors cleanly with logical CSS
                properties.
              </Text>
              <Button
                ghost
                sm
              >
                Action →
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {TOKEN_GROUPS.map((group) => (
        <section
          key={group.title}
          class={css.section}
        >
          <div class={css.groupHead}>
            <Heading
              as='h2'
              md
            >
              {group.title}
            </Heading>
            <Badge neutral>{group.tokens.length}</Badge>
          </div>
          <div class={css.swatchGrid}>
            {group.tokens.map((token) => (
              <div
                key={token}
                class={css.swatchCard}
              >
                <div
                  class={css.swatchBlock}
                  data-token-preview={token}
                />
                <InlineCode>{token}</InlineCode>
              </div>
            ))}
          </div>
        </section>
      ))}

      <details class={css.detailsBox}>
        <summary class={css.detailsSummary}>
          tokens.json (DTCG specification)
        </summary>
        <pre class={css.codeDump}>
          <code>{JSON.stringify(tokensJson, null, 2)}</code>
        </pre>
      </details>
    </BenchLayout>
  )
}
