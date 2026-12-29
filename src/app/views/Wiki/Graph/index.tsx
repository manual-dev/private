import { computeGraphLayout } from '../graphDiff.ts'
import { findOrphanPages } from '../markdownUtils.ts'
import * as wikiCss from '../style.css'
import * as graphBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiPage } from '../types.ts'

export function Graph({
  focusPage = null,
  allPages = [],
  visible = false,
  scope: requestedScope
}: {
  focusPage?: WikiPage | null
  allPages?: WikiPage[]
  visible?: boolean
  scope?: 'global' | 'local'
}) {
  const scope: 'global' | 'local' =
    requestedScope === 'global'
      ? 'global'
      : focusPage
        ? 'local'
        : 'global'
  const { nodes, edges } = computeGraphLayout(
    allPages,
    focusPage?.id ?? null,
    scope,
    820,
    520
  )
  const orphans = findOrphanPages(allPages).length
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const globalHref = focusPage
    ? `/wiki/graph?focus=${encodeURIComponent(focusPage.id)}&scope=global`
    : '/wiki/graph'
  const localHref = focusPage
    ? `/wiki/graph?focus=${encodeURIComponent(focusPage.id)}&scope=local`
    : ''

  return (
    <div
      class={css.stage}
      data-mode='graph'
      id='wk-view-graph'
      hidden={!visible}
    >
      <div class={css.graphBar}>
        <div class={css.seg} role='group' aria-label='Graph scope'>
          <a
            href={globalHref}
            data-graph-scope='global'
            aria-pressed={scope === 'global' ? 'true' : 'false'}
          >
            All pages
          </a>
          {focusPage ? (
            <a
              href={localHref}
              data-graph-scope='local'
              aria-pressed={scope === 'local' ? 'true' : 'false'}
            >
              Connected to current
            </a>
          ) : (
            <button
              type='button'
              data-graph-scope='local'
              aria-pressed='false'
              disabled
            >
              Connected to current
            </button>
          )}
        </div>

        <span class={css.graphStat} id='wk-graph-stat'>
          {nodes.length} pages · {edges.length} links · {orphans} unlinked
        </span>
        <span class={css.grow} />
        <div class={css.graphLegend}>
          <span>
            <i class={css.isVerified} />
            Verified
          </span>
          <span>
            <i class={css.stale} />
            Needs review
          </span>
          <span>
            <i class={css.orphan} />
            Unlinked
          </span>
        </div>
      </div>

      <div class={css.graphStage}>
        <svg
          id='wk-graph-svg'
          class={css.graphSvg}
          onclick={graphBrowser.openGraphNode}
          onkeydown={graphBrowser.activateGraphNode}
          onmouseover={graphBrowser.highlightGraphNode}
          onmouseout={graphBrowser.clearGraphHighlight}
          viewBox='0 0 820 520'
          role='img'
          aria-label='Wiki page link graph'
        >
          <g>
            {edges.map((e) => {
              const a = nodeMap.get(e.source)
              const b = nodeMap.get(e.target)
              if (!a || !b) {
                return null
              }
              return (
                <line
                  key={`${e.source}-${e.target}`}
                  x1={String(a.x)}
                  y1={String(a.y)}
                  x2={String(b.x)}
                  y2={String(b.y)}
                  class={wikiCss.gEdge}
                  data-source={e.source}
                  data-target={e.target}
                />
              )
            })}
          </g>
          <g>
            {nodes.map((n) => {
              const radius = Math.min(24, 11 + n.degree * 2.2)
              const shortTitle =
                n.title.length > 26
                  ? `${n.title.slice(0, 24).trimEnd()}…`
                  : n.title
              return (
                <g
                  key={n.id}
                  class={wikiCss.gNode}
                  data-status={n.status}
                  data-orphan={n.orphan ? 'true' : undefined}
                  data-focus={n.id === focusPage?.id ? 'true' : undefined}
                  transform={`translate(${n.x}, ${n.y})`}
                  role='button'
                  tabIndex={0}
                  aria-label={`Open ${n.title}`}
                  data-node-id={n.id}
                >
                  <circle r={String(radius)} class={wikiCss.gCircle} />
                  <text y={String(radius + 16)} class={wikiCss.gLabel}>
                    {shortTitle}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>
    </div>
  )
}
