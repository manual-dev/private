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
        <div class={css.pageHead}>
          <h1 class={css.pageTitle}>Component not found</h1>
          <p class={css.pageDesc}>No Sense story matched "{id}".</p>
        </div>
      </BenchLayout>
    )
  }

  const importSnippet = `import { ${entry.meta.title} } from '#sense'`

  return (
    <BenchLayout stories={stories} activePath={`/sense/${entry.meta.id}`}>
      <header class={css.pageHead}>
        <span class={css.pageMeta}>{entry.meta.group} · {entry.meta.pattern}</span>
        <div class={css.pageHeadRow}>
          <h1 class={css.pageTitle}>{entry.meta.title}</h1>
          <CopyButton value={importSnippet} label='Copy import' />
        </div>
        <p class={css.pageDesc}>{entry.meta.summary}</p>
      </header>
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
                  <section key={story.id} class={css.storyBlock}>
                    <h2 class={css.storyTitle}>{story.title}</h2>
                    <div class={css.storyCanvas}>{story.render()}</div>
                  </section>
                ))}
              </div>
            )
          },
          {
            id: 'spec',
            label: 'Spec',
            content: (
              <div class={css.specStack}>
                <section class={css.specSection}>
                  <h2 class={css.storyTitle}>Metadata</h2>
                  <dl class={css.specList}>
                    <div class={css.specRow}>
                      <dt class={css.specKey}>APG Pattern</dt>
                      <dd class={css.specVal}>{entry.meta.pattern}</dd>
                    </div>
                    <div class={css.specRow}>
                      <dt class={css.specKey}>Import</dt>
                      <dd class={css.specVal}>
                        <code class={css.specCode}>{importSnippet}</code>
                      </dd>
                    </div>
                    <div class={css.specRow}>
                      <dt class={css.specKey}>Tokens</dt>
                      <dd class={css.specVal}>
                        <code class={css.specCode}>{entry.meta.tokens.join(', ')}</code>
                      </dd>
                    </div>
                  </dl>
                </section>
                <section class={css.specSection}>
                  <h2 class={css.storyTitle}>Accessibility Checklist</h2>
                  <ul class={css.a11yList}>
                    {entry.meta.a11y.map((line) => (
                      <li>{line}</li>
                    ))}
                  </ul>
                </section>
              </div>
            )
          }
        ]}
      />
    </BenchLayout>
  )
}
