import { groupStories, loadAllStories } from './catalog.ts'
import { BenchLayout } from './layout.tsx'
import * as css from './style.css'

export const route = '/sense'

export default async function SenseBenchHome(): Promise<unknown> {
  const stories = await loadAllStories()
  const groups = groupStories(stories)

  return (
    <BenchLayout stories={stories} activePath='/sense'>
      <div style='display:grid;gap:6px'>
        <h1 style='margin:0;font-size:24px;letter-spacing:-0.02em;color:var(--ink)'>
          Sense Component Catalog
        </h1>
        <p style='margin:0;color:var(--ink-2);font-size:14px'>
          Dev-only workbench for {stories.length} isolated UI primitives across {groups.length} groups and 59 themes.
        </p>
      </div>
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
