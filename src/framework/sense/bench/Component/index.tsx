import { getContext } from '../../../context.ts'
import { CopyButton, Tabs } from '../../index.ts'
import { toggleStoryCode } from '../browser.ts'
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
      <BenchLayout
        stories={stories}
        activePath='/sense'
        breadcrumbs={[{ label: 'Not found' }]}
      >
        <div class={css.pageHead}>
          <h1 class={css.pageTitle}>Component not found</h1>
          <p class={css.pageDesc}>No Sense story matched "{id}".</p>
        </div>
      </BenchLayout>
    )
  }

  const importSnippet = `import { ${entry.meta.title} } from '#sense'`

  const inspector = (
    <>
      <section class={css.inspectorSection}>
        <span class={css.inspectorLabel}>Active Surface</span>
        <div class={css.surfaceReadout}>
          <span class={css.surfaceChip} data-layer-swatch='' />
          <span class={css.surfaceText} data-layer-label=''>L2 · --panel-bg</span>
        </div>
      </section>

      <section class={css.inspectorSection}>
        <span class={css.inspectorLabel}>Stories ({entry.stories.length})</span>
        <nav class={css.anchorList} aria-label='Stories on this page'>
          {entry.stories.map((story) => (
            <a key={story.id} href={`#story-${story.id}`} class={css.anchorLink}>
              <span>{story.title}</span>
              <span class={css.anchorHash}>#{story.id}</span>
            </a>
          ))}
        </nav>
      </section>

      {entry.meta.tokens.length ? (
        <section class={css.inspectorSection}>
          <span class={css.inspectorLabel}>Tokens ({entry.meta.tokens.length})</span>
          <div class={css.tokenList}>
            {entry.meta.tokens.map((token) => (
              <div key={token} class={css.tokenRow}>
                <span
                  class={css.tokenDot}
                  style={`background:var(${token})`}
                  aria-hidden='true'
                />
                <span>{token}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {entry.meta.keyboard.length ? (
        <section class={css.inspectorSection}>
          <span class={css.inspectorLabel}>Keyboard</span>
          <div class={css.kbdList}>
            {entry.meta.keyboard.map((item) => (
              <div key={`${item.key}-${item.action}`} class={css.kbdRow}>
                <kbd class={css.kbdCap}>{item.key}</kbd>
                <span>{item.action}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {entry.meta.a11y.length ? (
        <section class={css.inspectorSection}>
          <span class={css.inspectorLabel}>Accessibility</span>
          <ul class={css.checkList}>
            {entry.meta.a11y.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section class={css.inspectorSection}>
        <span class={css.inspectorLabel}>Source</span>
        <div class={css.fileFlags}>
          {entry.hasCss ? <span class={css.filePill}>CSS</span> : null}
          {entry.hasBrowser ? <span class={css.filePill}>JS</span> : null}
          {entry.hasTests ? <span class={css.filePill}>TEST</span> : null}
          <span class={css.filePill}>STORY</span>
        </div>
        <code class={css.filePath}>{entry.sourcePath}</code>
      </section>
    </>
  )

  return (
    <BenchLayout
      stories={stories}
      activePath={`/sense/${entry.meta.id}`}
      breadcrumbs={[
        { label: entry.meta.group, href: `/sense#group-${entry.meta.group.toLowerCase().replace(/\s+/g, '-')}` },
        { label: entry.meta.title }
      ]}
      inspector={inspector}
    >
      <header class={css.pageHead}>
        <div class={css.pageMetaRow}>
          <span class={css.pageMeta}>{entry.meta.group} · {entry.meta.pattern}</span>
          <span class={entry.meta.status === 'stable' ? css.statusStable : css.statusDraft}>
            {entry.meta.status}
          </span>
        </div>
        <div class={css.pageHeadRow}>
          <h1 class={css.pageTitle}>{entry.meta.title}</h1>
          <CopyButton value={importSnippet} label='Copy import' />
        </div>
        <p class={css.pageDesc}>{entry.meta.summary}</p>
      </header>

      <Tabs
        id='bench-specimen-tabs'
        ariaLabel='Component studio views'
        items={[
          {
            id: 'canvas',
            label: 'Canvas',
            badge: entry.stories.length,
            content: (
              <div class={css.storyGrid}>
                {entry.stories.map((story) => {
                  const snippet = entry.storySnippets[story.id]

                  return (
                    <section key={story.id} id={`story-${story.id}`} class={css.storyCard}>
                      <div class={css.storyBar}>
                        <div class={css.storyBarLeft}>
                          <a href={`#story-${story.id}`} class={css.storyTitle}>{story.title}</a>
                          <span class={css.storyId}>#{story.id}</span>
                        </div>
                        <div class={css.storyBarRight}>
                          <span class={css.surfacePill} data-layer-label=''>L2 · --panel-bg</span>
                          {snippet ? (
                            <button
                              type='button'
                              class={css.codeToggleBtn}
                              data-story-code-toggle={story.id}
                              data-active='false'
                              aria-expanded='false'
                              aria-controls={`story-code-${story.id}`}
                              onclick={toggleStoryCode}
                            >
                              JSX
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <div class={css.storyCanvas} data-bench-canvas='' dir='ltr'>
                        {story.render()}
                      </div>
                      {snippet ? (
                        <div id={`story-code-${story.id}`} class={css.storyCodePane} hidden>
                          <div class={css.storyCodeHead}>
                            <span>{entry.storyPath} · #{story.id}</span>
                            <CopyButton value={snippet} label='Copy JSX' />
                          </div>
                          <pre class={css.storyCode}><code>{snippet}</code></pre>
                        </div>
                      ) : null}
                    </section>
                  )
                })}
              </div>
            )
          },
          {
            id: 'props',
            label: 'Props',
            badge: entry.props.length || undefined,
            content: (
              <div class={css.propsWrap}>
                {entry.props.length ? (
                  <div class={css.apiTableWrap}>
                    <table class={css.apiTable}>
                      <thead>
                        <tr>
                          <th>Prop</th>
                          <th>Type</th>
                          <th>Default</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.props.map((prop) => (
                          <tr key={prop.name}>
                            <td>
                              <span class={css.propName}>{prop.name}</span>
                              {prop.required ? <span class={css.propReq} title='required'>*</span> : null}
                            </td>
                            <td>
                              <code class={css.propType}>{prop.type}</code>
                            </td>
                            <td>
                              <code class={css.propDefault}>{prop.defaultValue ?? (prop.required ? 'required' : '—')}</code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p class={css.emptyNote}>
                    No exported Props interface was found in <code>{entry.sourcePath}</code>.
                  </p>
                )}

                {entry.relatedTypes.length ? (
                  <section class={css.specSection}>
                    <h2 class={css.sectionTitle}>Exported Types</h2>
                    <pre class={css.codeDump}><code>{entry.relatedTypes.join('\n')}</code></pre>
                  </section>
                ) : null}
              </div>
            )
          },
          {
            id: 'spec',
            label: 'Spec',
            content: (
              <div class={css.specStack}>
                <section class={css.specSection}>
                  <h2 class={css.sectionTitle}>Component Metadata</h2>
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
                      <dt class={css.specKey}>Source</dt>
                      <dd class={css.specVal}>
                        <code class={css.specCode}>{entry.sourcePath}</code>
                      </dd>
                    </div>
                    <div class={css.specRow}>
                      <dt class={css.specKey}>Story</dt>
                      <dd class={css.specVal}>
                        <code class={css.specCode}>{entry.storyPath}</code>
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

                {entry.meta.a11y.length ? (
                  <section class={css.specSection}>
                    <h2 class={css.sectionTitle}>Accessibility Checklist</h2>
                    <ul class={css.a11yList}>
                      {entry.meta.a11y.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            )
          }
        ]}
      />
    </BenchLayout>
  )
}
