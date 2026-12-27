import * as wikiCss from '../style.css'

function setGraphHighlight(svg: Element, focusId: string | null): void {
  const edgeEls = svg.querySelectorAll<SVGLineElement>(`.${wikiCss.gEdge}`)
  const nodeEls = svg.querySelectorAll<SVGGElement>(`.${wikiCss.gNode}`)
  if (!focusId) {
    for (const l of edgeEls) {
      l.classList.remove(wikiCss.dim, wikiCss.hi)
    }
    for (const g of nodeEls) g.classList.remove(wikiCss.dim)
    return
  }
  const connected = new Set([focusId])
  for (const l of edgeEls) {
    const hit = l.dataset.source === focusId || l.dataset.target === focusId
    l.classList.toggle(wikiCss.hi, hit)
    l.classList.toggle(wikiCss.dim, !hit)
    if (hit) {
      if (l.dataset.source) connected.add(l.dataset.source)
      if (l.dataset.target) connected.add(l.dataset.target)
    }
  }
  for (const g of nodeEls) {
    g.classList.toggle(wikiCss.dim, !connected.has(g.dataset.nodeId ?? ''))
  }
}

export function highlightGraphNode(ev: Event): void {
  const svg = ev.currentTarget as Element | null
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    '[data-node-id]'
  )
  if (svg && node?.dataset.nodeId) {
    setGraphHighlight(svg, node.dataset.nodeId)
  }
}

export function clearGraphHighlight(ev: Event): void {
  const svg = ev.currentTarget as Element | null
  const related = (ev as MouseEvent).relatedTarget as Element | null
  if (svg && !related?.closest('[data-node-id]')) {
    setGraphHighlight(svg, null)
  }
}

export function openGraphNode(ev: Event): void {
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    '[data-node-id]'
  )
  if (node?.dataset.nodeId) {
    document.dispatchEvent(
      new CustomEvent('wiki:open-page', {
        detail: { pageId: node.dataset.nodeId, view: 'read' }
      })
    )
  }
}

export function activateGraphNode(ev: Event): void {
  const kev = ev as KeyboardEvent
  if (kev.key !== 'Enter' && kev.key !== ' ') return
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    '[data-node-id]'
  )
  if (node?.dataset.nodeId) {
    kev.preventDefault()
    document.dispatchEvent(
      new CustomEvent('wiki:open-page', {
        detail: { pageId: node.dataset.nodeId, view: 'read' }
      })
    )
  }
}

export function selectGraphScope(ev: Event): void {
  const scope = (ev.currentTarget as HTMLElement | null)?.dataset.graphScope
  if (!scope) return
  document.dispatchEvent(
    new CustomEvent('wiki:select-graph-scope', { detail: { scope } })
  )
}
