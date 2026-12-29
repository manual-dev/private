import { groupStories, loadAllStories } from './catalog.ts'
import { BenchLayout } from './layout.tsx'
import * as css from './style.css'

export const route = '/sense'

export default async function SenseBenchHome(): Promise<unknown> {
  const stories = await loadAllStories()
  const groups = groupStories(stories)

  return (
    <BenchLayout stories={stories} activePath='/sense' wide>
      <header class={css.pageHead}>
        <h1 class={css.pageTitle}>Sense Component Catalog</h1>
        <p class={css.pageDesc}>
          {stories.length} isolated UI primitives across {groups.length} groups and 59 themes.
        </p>
      </header>
      <div class={css.catalogGrid}>
        {stories.map((item) => (
          <a key={item.meta.id} href={`/sense/${item.meta.id}`} class={css.tile}>
            <span class={css.tileTitle}>{item.meta.title}</span>
            <span class={css.tileMeta}>{item.meta.group} · {item.meta.pattern}</span>
            <span class={css.tileDesc}>{item.meta.summary}</span>
          </a>
        ))}
      </div>
    </BenchLayout>
  )
}
