import { getContext } from '#context'
import { Badge } from '../../../../framework/sense/Badge/index.tsx'
import { Card } from '../../../../framework/sense/Card/index.tsx'
import { ColorSwatch } from '../../../../framework/sense/ColorSwatch/index.tsx'
import { CopyButton } from '../../../../framework/sense/CopyButton/index.tsx'
import { EmptyState } from '../../../../framework/sense/EmptyState/index.tsx'
import { Eyebrow } from '../../../../framework/sense/Eyebrow/index.tsx'
import { Heading } from '../../../../framework/sense/Heading/index.tsx'
import { InlineCode } from '../../../../framework/sense/InlineCode/index.tsx'
import { Kbd } from '../../../../framework/sense/Kbd/index.tsx'
import { Table } from '../../../../framework/sense/Table/index.tsx'
import { Tabs } from '../../../../framework/sense/Tabs/index.tsx'
import { Tag } from '../../../../framework/sense/Tag/index.tsx'
import { Text } from '../../../../framework/sense/Text/index.tsx'
import {
  setBenchElevation,
  setBenchScale,
  setBenchViewport,
  toggleStoryCode
} from '../browser.ts'
import { findStory, loadAllStories } from '../catalog.ts'
import { BenchLayout } from '../layout.tsx'
import * as css from './style.css'

const whitespaceRe = /\s+/g

export const route = '/sense/:component'

const LAYERS = [
  { value: '0', short: 'L0', name: 'Canvas', token: '--layer-0' },
  { value: '1', short: 'L1', name: 'Pane', token: '--layer-1' },
  { value: '2', short: 'L2', name: 'Panel', token: '--layer-2' },
  { value: '3', short: 'L3', name: 'Surface', token: '--layer-3' },
  { value: '4', short: 'L4', name: 'Foot', token: '--layer-4' }
] as const

const VIEWPORTS = [
  { value: '100%', label: 'Full' },
  { value: '1024px', label: '1024' },
  { value: '780px', label: '780' },
  { value: '390px', label: '390' },
  { value: '320px', label: '320' }
] as const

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
        <EmptyState
          icon='magnifying-glass'
          title='Component not found'
          description={`No Sense story matched "${id}".`}
        />
      </BenchLayout>
    )
  }

  const importSnippet = `import { ${entry.meta.title} } from '#sense'`

  return (
    <BenchLayout
      stories={stories}
      activePath={`/sense/${entry.meta.id}`}
      breadcrumbs={[
        {
          label: entry.meta.group,
          href: `/sense#group-${entry.meta.group.toLowerCase().replaceAll(whitespaceRe, '-')}`
        },
        { label: entry.meta.title }
      ]}
    >
      <header class={css.head}>
        <div class={css.headMeta}>
          <Eyebrow accent>{entry.meta.group}</Eyebrow>
          <Tag>{entry.meta.pattern}</Tag>
          <Badge
            done={entry.meta.status === 'stable'}
            warn={entry.meta.status !== 'stable'}
          >
            {entry.meta.status}
          </Badge>
          {entry.subparts.length > 0 ? (
            <Badge accent>
              {entry.subparts.length} co-located parts
            </Badge>
          ) : null}
        </div>
        <div class={css.headRow}>
          <Heading
            as='h1'
            xxl
          >
            {entry.meta.title}
          </Heading>
          <CopyButton
            value={importSnippet}
            label='Copy import'
          />
        </div>
        <Text
          md
          muted
          class={css.summary}
        >
          {entry.meta.summary}
        </Text>
      </header>

      <div
        class={css.stageStrip}
        role='toolbar'
        aria-label='Stage surface and viewport'
      >
        <div
          class={css.stripGroup}
          role='group'
          aria-label='Elevation surface layer'
        >
          <span class={css.stripLabel}>Surface</span>
          <div class={css.layerRail}>
            {LAYERS.map((layer) => (
              <button
                key={layer.value}
                type='button'
                class={css.layerChip}
                data-layer-value={layer.value}
                data-active={layer.value === '2' ? 'true' : 'false'}
                aria-pressed={layer.value === '2' ? 'true' : 'false'}
                title={`${layer.short} · ${layer.name} (${layer.token})`}
                onclick={setBenchElevation}
              >
                <span
                  class={css.layerSwatch}
                  data-token-preview={layer.token}
                  aria-hidden='true'
                />
                <span class={css.layerCode}>{layer.short}</span>
                <span class={css.layerName}>{layer.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div class={css.stripEnd}>
          <div
            class={css.segGroup}
            role='group'
            aria-label='Viewport width'
          >
            {VIEWPORTS.map((vp) => (
              <button
                key={vp.value}
                type='button'
                class={css.segBtn}
                data-viewport={vp.value}
                data-active={vp.value === '100%' ? 'true' : 'false'}
                aria-pressed={vp.value === '100%' ? 'true' : 'false'}
                onclick={setBenchViewport}
              >
                {vp.label}
              </button>
            ))}
          </div>

          <div
            class={css.segGroup}
            role='group'
            aria-label='Text scale'
          >
            <button
              type='button'
              class={css.segBtn}
              data-scale-value='100'
              data-active='true'
              aria-pressed='true'
              onclick={setBenchScale}
            >
              100%
            </button>
            <button
              type='button'
              class={css.segBtn}
              data-scale-value='200'
              data-active='false'
              aria-pressed='false'
              title='Scale all --text-* tokens to 200% (WCAG text resize check)'
              onclick={setBenchScale}
            >
              200%
            </button>
          </div>
        </div>
      </div>

      <Tabs
        id='bench-specimen-tabs'
        ariaLabel='Component documentation views'
        items={[
          {
            id: 'canvas',
            label: 'Canvas',
            badge: entry.stories.length,
            content: (
              <div class={css.canvasStack}>
                {entry.stories.length > 1 ? (
                  <nav
                    class={css.jumpBar}
                    aria-label='Stories on this page'
                  >
                    {entry.stories.map((story) => (
                      <a
                        key={story.id}
                        href={`#story-${story.id}`}
                        class={css.jumpLink}
                      >
                        {story.title}
                      </a>
                    ))}
                  </nav>
                ) : null}

                {entry.stories.map((story) => {
                  const snippet = entry.storySnippets[story.id]

                  return (
                    <section
                      key={story.id}
                      id={`story-${story.id}`}
                      class={css.storyCard}
                    >
                      <header class={css.storyBar}>
                        <div class={css.storyBarStart}>
                          <a
                            href={`#story-${story.id}`}
                            class={css.storyTitle}
                          >
                            {story.title}
                          </a>
                          <InlineCode>#{story.id}</InlineCode>
                        </div>
                        <div class={css.storyBarEnd}>
                          <span class={css.layerReadout}>
                            <span
                              class={css.layerReadoutDot}
                              data-layer-swatch=''
                              data-token-preview='--layer-2'
                              aria-hidden='true'
                            />
                            <span data-layer-label=''>
                              L2 · --panel-bg
                            </span>
                          </span>
                          {snippet ? (
                            <button
                              type='button'
                              class={css.codeToggle}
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
                      </header>

                      <div
                        class={css.storyCanvas}
                        data-bench-canvas=''
                        dir='ltr'
                      >
                        {story.render()}
                      </div>

                      {snippet ? (
                        <div
                          id={`story-code-${story.id}`}
                          class={css.codePane}
                          hidden
                        >
                          <div class={css.codeHead}>
                            <span class={css.codeSource}>
                              {entry.storyPath} · #{story.id}
                            </span>
                            <CopyButton
                              value={snippet}
                              label='Copy JSX'
                            />
                          </div>
                          <pre class={css.codeBody}>
                            <code>{snippet}</code>
                          </pre>
                        </div>
                      ) : null}
                    </section>
                  )
                })}
              </div>
            )
          },
          {
            id: 'api',
            label: 'API & Parts',
            badge: entry.props.length || undefined,
            content: (
              <div class={css.specStack}>
                <Card
                  raised
                  padMd
                  class={css.infoCard}
                >
                  <div class={css.infoGrid}>
                    <div class={css.infoCell}>
                      <Eyebrow>Import</Eyebrow>
                      <InlineCode>{importSnippet}</InlineCode>
                    </div>
                    <div class={css.infoCell}>
                      <Eyebrow>Source Module</Eyebrow>
                      <InlineCode>{entry.sourcePath}</InlineCode>
                    </div>
                    <div class={css.infoCell}>
                      <Eyebrow>Files</Eyebrow>
                      <div class={css.badgeRow}>
                        <Badge done>TSX</Badge>
                        {entry.hasCss ? (
                          <Badge done>CSS</Badge>
                        ) : null}
                        {entry.hasBrowser ? (
                          <Badge accent>JS</Badge>
                        ) : null}
                        {entry.hasTests ? (
                          <Badge done>TEST</Badge>
                        ) : null}
                        <Badge neutral>STORY</Badge>
                      </div>
                    </div>
                  </div>
                </Card>

                {entry.subparts.length > 0 ? (
                  <section class={css.section}>
                    <Heading
                      as='h2'
                      md
                    >
                      Co-located Subparts ({entry.subparts.length})
                    </Heading>
                    <div class={css.subpartGrid}>
                      {entry.subparts.map((part) => (
                        <Card
                          key={part.name}
                          flat
                          padSm
                          class={css.subpartCard}
                        >
                          <div class={css.subpartTop}>
                            <span class={css.subpartName}>
                              {entry.folder}/{part.name}/
                            </span>
                            {part.hasStory ? (
                              <a
                                href={`/sense/${part.name.toLowerCase()}`}
                                class={css.subpartLink}
                              >
                                Open →
                              </a>
                            ) : null}
                          </div>
                          <div class={css.badgeRow}>
                            <Badge neutral>index.tsx</Badge>
                            {part.hasCss ? (
                              <Badge done>style.css</Badge>
                            ) : null}
                            {part.hasBrowser ? (
                              <Badge accent>browser.ts</Badge>
                            ) : null}
                            {part.hasStory ? (
                              <Badge neutral>story.tsx</Badge>
                            ) : null}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </section>
                ) : null}

                <section class={css.section}>
                  <Heading
                    as='h2'
                    md
                  >
                    Props
                  </Heading>
                  {entry.props.length ? (
                    <Table
                      caption={`${entry.meta.title} component properties`}
                    >
                      <thead>
                        <tr>
                          <th scope='col'>Prop</th>
                          <th scope='col'>Type</th>
                          <th scope='col'>Default</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.props.map((prop) => (
                          <tr key={prop.name}>
                            <td>
                              <span class={css.propName}>
                                {prop.name}
                              </span>
                              {prop.required ? (
                                <Badge
                                  warn
                                  class={css.reqBadge}
                                >
                                  req
                                </Badge>
                              ) : null}
                            </td>
                            <td>
                              <InlineCode>{prop.type}</InlineCode>
                            </td>
                            <td>
                              <InlineCode>
                                {prop.defaultValue ??
                                  (prop.required ? 'required' : '—')}
                              </InlineCode>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <Text
                      sm
                      muted
                    >
                      No exported Props interface was found in{' '}
                      <InlineCode>{entry.sourcePath}</InlineCode>.
                    </Text>
                  )}
                </section>

                {entry.relatedTypes.length ? (
                  <section class={css.section}>
                    <Heading
                      as='h2'
                      md
                    >
                      Exported Types
                    </Heading>
                    <pre class={css.codeDump}>
                      <code>{entry.relatedTypes.join('\n')}</code>
                    </pre>
                  </section>
                ) : null}
              </div>
            )
          },
          {
            id: 'a11y',
            label: 'Tokens & A11y',
            badge: entry.meta.tokens?.length || undefined,
            content: (
              <div class={css.specStack}>
                {entry.meta.tokens?.length ? (
                  <section class={css.section}>
                    <Heading
                      as='h2'
                      md
                    >
                      Design Tokens ({entry.meta.tokens.length})
                    </Heading>
                    <div class={css.tokenGrid}>
                      {entry.meta.tokens.map((token) => (
                        <div
                          key={token}
                          class={css.tokenCard}
                        >
                          <ColorSwatch
                            token={token}
                            label={token}
                            md
                          />
                          <InlineCode>{token}</InlineCode>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {entry.meta.keyboard?.length ? (
                  <section class={css.section}>
                    <Heading
                      as='h2'
                      md
                    >
                      Keyboard Interaction
                    </Heading>
                    <div class={css.kbdGrid}>
                      {entry.meta.keyboard.map((item) => (
                        <div
                          key={`${item.key}-${item.action}`}
                          class={css.kbdRow}
                        >
                          <Kbd>{item.key}</Kbd>
                          <Text
                            as='span'
                            sm
                            muted
                          >
                            {item.action}
                          </Text>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {entry.meta.a11y?.length ? (
                  <section class={css.section}>
                    <Heading
                      as='h2'
                      md
                    >
                      Accessibility Contract
                    </Heading>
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
