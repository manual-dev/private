import * as css from './catalog.css'
import { groupStories, loadAllStories } from './catalog.ts'
import { BenchLayout } from './layout.tsx'
import { Badge } from '../../../framework/sense/Badge/index.tsx'
import { Card } from '../../../framework/sense/Card/index.tsx'
import { Eyebrow } from '../../../framework/sense/Eyebrow/index.tsx'
import { Heading } from '../../../framework/sense/Heading/index.tsx'
import { Kbd } from '../../../framework/sense/Kbd/index.tsx'
import { Lead } from '../../../framework/sense/Lead/index.tsx'
import { MetricStrip } from '../../../framework/sense/MetricStrip/index.tsx'
import { Stat } from '../../../framework/sense/Stat/index.tsx'
import { Text } from '../../../framework/sense/Text/index.tsx'
import { DARK_THEMES, LIGHT_THEMES } from '../../../framework/sense/themes/index.ts'

const whitespaceRe = /\s+/g

function groupSlug(group: string): string {
  return group.toLowerCase().replaceAll(whitespaceRe, '-')
}

export const route = '/sense'

export default async function SenseBenchHome(): Promise<unknown> {
  const stories = await loadAllStories()
  const groups = groupStories(stories)
  const totalStories = stories.reduce(
    (sum, item) => sum + item.stories.length,
    0
  )
  const totalSubparts = stories.reduce(
    (sum, item) => sum + item.subparts.length,
    0
  )
  const totalThemes = DARK_THEMES.length + LIGHT_THEMES.length

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense'
      breadcrumbs={[{ label: 'Catalog' }]}
      wide
    >
      <header class={css.hero}>
        <Eyebrow accent>
          Design System · Single Source of Truth
        </Eyebrow>
        <Heading
          as='h1'
          xxl
        >
          Sense Component Library
        </Heading>
        <Lead>
          Co-located, theme-aware UI primitives built on pure CSS Grid
          and the 37-token theme contract. Press <Kbd>/</Kbd> to
          filter components, switch themes live with zero scroll
          reset, or test RTL, Glow, and L0–L4 elevation layers
          directly on the stage.
        </Lead>
      </header>

      <MetricStrip>
        <Stat
          label='Primitives'
          value={stories.length}
          delta={`${groups.length} groups`}
        />
        <Stat
          label='Subparts'
          value={totalSubparts}
          delta='co-located folders'
        />
        <Stat
          label='Stories'
          value={totalStories}
          delta='live specimens'
        />
        <Stat
          label='Themes'
          value={totalThemes}
          delta={`${DARK_THEMES.length} dark · ${LIGHT_THEMES.length} light`}
        />
      </MetricStrip>

      {groups.map((group) => {
        const slug = groupSlug(group.group)

        return (
          <section
            key={group.group}
            id={`group-${slug}`}
            class={css.groupSection}
          >
            <div class={css.groupHeader}>
              <Heading
                as='h2'
                md
              >
                {group.group}
              </Heading>
              <Badge neutral>{group.items.length}</Badge>
            </div>
            <div class={css.grid}>
              {group.items.map((item) => (
                <Card
                  key={item.meta.id}
                  href={`/sense/${item.meta.id}`}
                  interactive
                  padMd
                  class={css.tile}
                >
                  <div class={css.tileTop}>
                    <span class={css.tileTitle}>
                      {item.meta.title}
                    </span>
                    <div class={css.tileBadges}>
                      {item.subparts.length > 0 ? (
                        <Badge accent>
                          {item.subparts.length} parts
                        </Badge>
                      ) : null}
                      {item.hasBrowser ? (
                        <Badge neutral>JS</Badge>
                      ) : null}
                    </div>
                  </div>
                  <Text
                    as='span'
                    xs
                    subtle
                    class={css.tilePattern}
                  >
                    {item.meta.pattern}
                  </Text>
                  <Text
                    as='span'
                    sm
                    muted
                    class={css.tileSummary}
                  >
                    {item.meta.summary}
                  </Text>
                </Card>
              ))}
            </div>
          </section>
        )
      })}
    </BenchLayout>
  )
}
