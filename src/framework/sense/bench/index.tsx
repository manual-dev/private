import { groupStories, loadAllStories } from './catalog.ts'
import { BenchLayout } from './layout.tsx'
import * as css from './style.css'

export const route = '/sense'

export default async function SenseBenchHome(): Promise<unknown> {
  const stories = await loadAllStories()
  const groups = groupStories(stories)
  const totalStories = stories.reduce((sum, item) => sum + item.stories.length, 0)

  return (
    <BenchLayout
      stories={stories}
      activePath='/sense'
      breadcrumbs={[{ label: 'Catalog' }]}
      wide
    >
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Sense Component Catalog</h1>
        <p class={css.pageDesc}>
          Isolated UI primitives built on pure CSS Grid and the 37-token theme contract. Press <kbd class={css.kbdCap}>/</kbd> to jump to any component.
        </p>
      </header>

      <div class={css.statsStrip}>
        <div class={css.statCell}>
          <span class={css.statValue}>{stories.length}</span>
          <span class={css.statLabel}>Primitives</span>
        </div>
        <div class={css.statCell}>
          <span class={css.statValue}>{groups.length}</span>
          <span class={css.statLabel}>Groups</span>
        </div>
        <div class={css.statCell}>
          <span class={css.statValue}>{totalStories}</span>
          <span class={css.statLabel}>Stories</span>
        </div>
        <div class={css.statCell}>
          <span class={css.statValue}>59</span>
          <span class={css.statLabel}>Themes</span>
        </div>
      </div>

      {groups.map((group) => {
        const slug = group.group.toLowerCase().replace(/\s+/g, '-')

        return (
          <section key={group.group} id={`group-${slug}`} class={css.catalogSection}>
            <h2 class={css.sectionTitle}>
              {group.group} · {group.items.length}
            </h2>
            <div class={css.catalogGrid}>
              {group.items.map((item) => (
                <a key={item.meta.id} href={`/sense/${item.meta.id}`} class={css.tile}>
                  <div class={css.tileHead}>
                    <span class={css.tileTitle}>{item.meta.title}</span>
                    <span class={css.tileCount}>{item.stories.length} {item.stories.length === 1 ? 'story' : 'stories'}</span>
                  </div>
                  <span class={css.tileMeta}>{item.meta.pattern}</span>
                  <span class={css.tileDesc}>{item.meta.summary}</span>
                </a>
              ))}
            </div>
          </section>
        )
      })}
    </BenchLayout>
  )
}
