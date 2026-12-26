import * as css from '../style.css'
import {
  activeWiki,
  openPage,
  renderGraph,
  setGraphHighlight
} from '../browser.ts'

export function highlightGraphNode(ev: Event): void {
  const svg = ev.currentTarget as Element | null
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    `.${css.gNode}`
  )
  if (svg && node?.dataset.nodeId) {
    setGraphHighlight(svg, node.dataset.nodeId)
  }
}

export function clearGraphHighlight(ev: Event): void {
  const svg = ev.currentTarget as Element | null
  const related = (ev as MouseEvent).relatedTarget as Element | null
  if (svg && !related?.closest(`.${css.gNode}`)) {
    setGraphHighlight(svg, null)
  }
}

export function openGraphNode(ev: Event): void {
  const rt = activeWiki
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    `.${css.gNode}`
  )
  if (rt && node?.dataset.nodeId) {
    openPage(rt, node.dataset.nodeId, 'read')
  }
}

export function activateGraphNode(ev: Event): void {
  const kev = ev as KeyboardEvent
  if (kev.key !== 'Enter' && kev.key !== ' ') return
  const rt = activeWiki
  const node = (ev.target as Element | null)?.closest<SVGGElement>(
    `.${css.gNode}`
  )
  if (rt && node?.dataset.nodeId) {
    kev.preventDefault()
    openPage(rt, node.dataset.nodeId, 'read')
  }
}

export function selectGraphScope(ev: Event): void {
  const rt = activeWiki
  const scope = (ev.currentTarget as HTMLElement | null)?.dataset
    .graphScope as 'global' | 'local' | undefined
  if (!rt || !scope) {
    return
  }
  rt.graphScope = scope
  renderGraph(rt)
}
