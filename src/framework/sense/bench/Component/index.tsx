import { getContext } from '../../../context.ts'
import { CopyButton, Tabs } from '../../index.ts'
import { findStory, loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from '../style.css'

export const route = '/sense/:component'

export default async function SenseBenchComponent(): Promise<unknown> {
  const stories = await loadAllStories()
  const id = getContext().params?.component ?? ''
  const entry = findStory(stories, id)

  if (!entry) {
    return (
      <BenchLayout stories={stories} activePath='/sense'>
        <h1 style='margin:0;color:var(--ink)'>Component not found</h1>
        <p style='margin:0;color:var(--ink-2)'>No Sense story matched "{id}".</p>
      </BenchLayout>
    )
  }

  const importSnippet = `import { ${entry.meta.title} } from '#sense'`

  return (
    <BenchLayout stories={stories} activePath={`/sense/${entry.meta.id}`}>
      <div style='display:grid;gap:8px'>
        <div style='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center'>
          <h1 style='margin:0;font-size:22px;color:var(--ink)'>{entry.meta.title}</h1>
          <CopyButton value={importSnippet} label='Copy import' />
        </div>
        <p style='margin:0;color:var(--ink-2);font-size:13.5px'>{entry.meta.summary}</p>
      </div>
      <Tabs
        id='bench-specimen-tabs'
        ariaLabel='Specimen view'
        items={[
          {
            id: 'preview',
            label: 'Preview',
            content: (
              <div class={css.storyGrid}>
                {entry.stories.map((story) => (
                  <section key={story.id} class={css.storyCard}>
                    <h2 class={css.storyTitle}>{story.title}</h2>
                    <div>{story.render()}</div>
                  </section>
                ))}
              </div>
            )
          },
          {
            id: 'spec',
            label: 'Spec',
            content: (
              <div style='display:grid;gap:16px'>
                <div class={css.storyCard}>
                  <h2 class={css.storyTitle}>Metadata</h2>
                  <p style='margin:0;font-size:13px;color:var(--ink)'>APG Pattern: {entry.meta.pattern}</p>
                  <p style='margin:0;font-size:13px;color:var(--ink-2)'>Import: <code>{importSnippet}</code></p>
                  <p style='margin:0;font-size:13px;color:var(--ink-2)'>Tokens: {entry.meta.tokens.join(', ')}</p>
                </div>
                <div class={css.storyCard}>
                  <h2 class={css.storyTitle}>Accessibility Checklist</h2>
                  <ul style='margin:0;padding-inline-start:18px;display:grid;gap:4px;font-size:13px;color:var(--ink)'>
                    {entry.meta.a11y.map((line) => (
                      <li>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          }
        ]}
      />
    </BenchLayout>
  )
}
