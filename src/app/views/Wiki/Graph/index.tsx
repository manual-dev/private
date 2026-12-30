import * as browser from './browser.ts'
import * as css from './style.css'

type WikiStatus = 'verified' | 'stale' | 'draft'

export interface GraphPage {
  id: string
  title: string
  folder: string
  status: WikiStatus
  body: string
}

interface GraphNode {
  id: string
  title: string
  folder: string
  status: WikiStatus
  degree: number
  orphan: boolean
  x: number
  y: number
}

interface GraphEdge {
  source: string
  target: string
}

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const INLINE_CODE_RE = /`[^`]+`/g
const GRAPH_WIDTH = 820
const GRAPH_HEIGHT = 520

function extractWikiLinks(markdown: string): string[] {
  const stripped = markdown
    .replace(CODE_BLOCK_RE, '')
    .replace(INLINE_CODE_RE, '')
  const out: string[] = []
  const seen = new Set<string>()
  WIKI_LINK_RE.lastIndex = 0
  let match = WIKI_LINK_RE.exec(stripped)
  while (match) {
    const raw = match[1].split('|')[0].trim()
    const key = raw.toLowerCase()
    if (raw && !seen.has(key)) {
      seen.add(key)
      out.push(raw)
    }
    match = WIKI_LINK_RE.exec(stripped)
  }
  return out
}

function resolvePageByTitle(title: string, pages: GraphPage[]) {
  const lower = title.trim().toLowerCase()
  return pages.find(
    (p) => p.title.toLowerCase() === lower || p.id === lower
  )
}

function countOrphans(pages: GraphPage[]): number {
  let count = 0
  for (const target of pages) {
    const targetTitle = target.title.toLowerCase()
    const hasIncoming = pages.some((p) => {
      if (p.id === target.id) {
        return false
      }
      return p.body
        .split('\n')
        .some((line) =>
          extractWikiLinks(line).some(
            (l) => l.toLowerCase() === targetTitle
          )
        )
    })
    const hasOutgoing = extractWikiLinks(target.body).some((l) =>
      Boolean(resolvePageByTitle(l, pages))
    )
    if (!hasIncoming && !hasOutgoing) {
      count += 1
    }
  }
  return count
}

function computeGraphLayout(
  pages: GraphPage[],
  focusPageId: string | null,
  scope: 'global' | 'local'
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const edgeSet = new Set<string>()
  const allEdges: GraphEdge[] = []

  for (const page of pages) {
    for (const label of extractWikiLinks(page.body)) {
      const target = resolvePageByTitle(label, pages)
      if (!target || target.id === page.id) {
        continue
      }
      const key =
        page.id < target.id
          ? `${page.id}::${target.id}`
          : `${target.id}::${page.id}`
      if (!edgeSet.has(key)) {
        edgeSet.add(key)
        allEdges.push({ source: page.id, target: target.id })
      }
    }
  }

  let visibleIds = new Set(pages.map((p) => p.id))
  if (scope === 'local' && focusPageId) {
    visibleIds = new Set([focusPageId])
    for (const e of allEdges) {
      if (e.source === focusPageId) {
        visibleIds.add(e.target)
      }
      if (e.target === focusPageId) {
        visibleIds.add(e.source)
      }
    }
  }

  const edges = allEdges.filter(
    (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
  )
  const degreeMap = new Map<string, number>()
  for (const e of allEdges) {
    degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1)
    degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1)
  }

  const visiblePages = pages.filter((p) => visibleIds.has(p.id))
  const cx = GRAPH_WIDTH / 2
  const cy = GRAPH_HEIGHT / 2
  const rx = GRAPH_WIDTH * 0.37
  const ry = GRAPH_HEIGHT * 0.38

  let centerId: string | null = scope === 'local' ? focusPageId : null
  if (!centerId && visiblePages.length > 2) {
    let bestDegree = 0
    for (const p of visiblePages) {
      const d = degreeMap.get(p.id) ?? 0
      if (d > bestDegree) {
        bestDegree = d
        centerId = p.id
      }
    }
    if (bestDegree < 4) {
      centerId = null
    }
  }

  const ringPages = centerId
    ? visiblePages.filter((p) => p.id !== centerId)
    : visiblePages

  const nodes: GraphNode[] = visiblePages.map((p) => {
    const degree = degreeMap.get(p.id) ?? 0
    if (p.id === centerId) {
      return {
        id: p.id,
        title: p.title,
        folder: p.folder,
        status: p.status,
        degree,
        orphan: degree === 0,
        x: cx,
        y: cy
      }
    }
    const posIdx = ringPages.findIndex((x) => x.id === p.id)
    const count = Math.max(1, ringPages.length)
    const angle =
      (Math.PI * 2 * Math.max(0, posIdx)) / count - Math.PI / 2
    return {
      id: p.id,
      title: p.title,
      folder: p.folder,
      status: p.status,
      degree,
      orphan: degree === 0,
      x: Math.round(cx + Math.cos(angle) * rx),
      y: Math.round(cy + Math.sin(angle) * ry)
    }
  })

  return { nodes, edges }
}

export function Graph({
  focusPage = null,
  allPages = [],
  visible = false,
  scope: requestedScope
}: {
  focusPage?: GraphPage | null
  allPages?: GraphPage[]
  visible?: boolean
  scope?: 'global' | 'local'
}) {
  let scope: 'global' | 'local' = 'global'
  if (requestedScope === 'global') {
    scope = 'global'
  } else if (focusPage) {
    scope = 'local'
  }
  const { nodes, edges } = computeGraphLayout(
    allPages,
    focusPage?.id ?? null,
    scope
  )
  const orphans = countOrphans(allPages)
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
        <div
          class={css.seg}
          role='group'
          aria-label='Graph scope'
        >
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

        <span
          class={css.graphStat}
          id='wk-graph-stat'
        >
          {nodes.length} pages · {edges.length} links · {orphans}{' '}
          unlinked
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
          onclick={browser.openGraphNode}
          onkeydown={browser.activateGraphNode}
          onmouseover={browser.highlightGraphNode}
          onmouseout={browser.clearGraphHighlight}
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
                  class={css.gEdge}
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
                  class={css.gNode}
                  data-status={n.status}
                  data-orphan={n.orphan ? 'true' : undefined}
                  data-focus={
                    n.id === focusPage?.id ? 'true' : undefined
                  }
                  transform={`translate(${n.x}, ${n.y})`}
                  role='button'
                  tabIndex={0}
                  aria-label={`Open ${n.title}`}
                  data-node-id={n.id}
                >
                  <circle
                    r={String(radius)}
                    class={css.gCircle}
                  />
                  <text
                    y={String(radius + 16)}
                    class={css.gLabel}
                  >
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
