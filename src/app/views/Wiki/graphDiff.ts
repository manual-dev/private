import {
  WIKI_LINK_RE,
  extractExcerpt,
  extractHeadings,
  extractWikiLinks,
  findOrphanPages,
  resolvePageByTitle
} from './markdownUtils.ts'
import { CURRENT_USER_ID, FOLDERS, MEMBERS } from './meta.ts'
import { SEED_PAGES } from './pages.ts'

import type {
  WikiDiffResult,
  WikiDiffRow,
  WikiGraphEdge,
  WikiGraphNode,
  WikiInitialPayload,
  WikiPage,
  WikiSearchHit
} from './types.ts'

export function computeLineDiff(
  fromText: string,
  toText: string
): WikiDiffResult {
  const a = fromText.replaceAll('\r\n', '\n').split('\n')
  const b = toText.replaceAll('\r\n', '\n').split('\n')
  const n = a.length
  const m = b.length

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array<number>(m + 1).fill(0)
  )
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const rows: WikiDiffRow[] = []
  let i = 0
  let j = 0
  let lineA = 1
  let lineB = 1
  let added = 0
  let removed = 0

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ kind: 'ctx', a: lineA, b: lineB, txt: a[i] })
      i += 1
      j += 1
      lineA += 1
      lineB += 1
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ kind: 'del', a: lineA, b: '', txt: a[i] })
      i += 1
      lineA += 1
      removed += 1
    } else {
      rows.push({ kind: 'add', a: '', b: lineB, txt: b[j] })
      j += 1
      lineB += 1
      added += 1
    }
  }
  while (i < n) {
    rows.push({ kind: 'del', a: lineA, b: '', txt: a[i] })
    i += 1
    lineA += 1
    removed += 1
  }
  while (j < m) {
    rows.push({ kind: 'add', a: '', b: lineB, txt: b[j] })
    j += 1
    lineB += 1
    added += 1
  }

  return { rows, added, removed }
}

export function computeGraphLayout(
  pages: WikiPage[],
  focusPageId: string | null = null,
  scope: 'global' | 'local' = 'global',
  width = 820,
  height = 520
): { nodes: WikiGraphNode[]; edges: WikiGraphEdge[] } {
  const edgeSet = new Set<string>()
  const allEdges: WikiGraphEdge[] = []

  for (const page of pages) {
    for (const label of extractWikiLinks(page.body)) {
      const target = resolvePageByTitle(label, pages)
      if (!target || target.id === page.id) continue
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
      if (e.source === focusPageId) visibleIds.add(e.target)
      if (e.target === focusPageId) visibleIds.add(e.source)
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
  const cx = width / 2
  const cy = height / 2
  const rx = width * 0.37
  const ry = height * 0.38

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
    if (bestDegree < 4) centerId = null
  }

  const ringPages = centerId
    ? visiblePages.filter((p) => p.id !== centerId)
    : visiblePages

  const nodes: WikiGraphNode[] = visiblePages.map((p) => {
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

export function searchVault(
  pages: WikiPage[],
  query: string
): WikiSearchHit[] {
  const q = query.trim().toLowerCase()
  if (!q) {
    return pages.slice(0, 8).map((p) => ({
      pageId: p.id,
      title: p.title,
      folder: p.folder,
      status: p.status,
      matchKind: 'title',
      snippet: extractExcerpt(p.body, 88)
    }))
  }

  const hits: WikiSearchHit[] = []
  for (const page of pages) {
    if (
      page.title.toLowerCase().includes(q) ||
      page.folder.toLowerCase().includes(q)
    ) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'title',
        snippet: extractExcerpt(page.body, 96)
      })
      continue
    }
    const heading = extractHeadings(page.body).find((h) =>
      h.text.toLowerCase().includes(q)
    )
    if (heading) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'heading',
        snippet: `Section: ${heading.text}`
      })
      continue
    }
    const bodyLine = page.body
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.toLowerCase().includes(q))
    if (bodyLine) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'body',
        snippet: bodyLine
          .replace(/^[-*>\s]+/, '')
          .replace(WIKI_LINK_RE, '$1')
          .slice(0, 110)
      })
    }
  }
  const rank: Record<'title' | 'heading' | 'body', number> = {
    title: 0,
    heading: 1,
    body: 2
  }
  return hits.sort((a, b) => rank[a.matchKind] - rank[b.matchKind])
}

export function getHealthStats(pages: WikiPage[]): {
  total: number
  verified: number
  stale: number
  draft: number
  orphans: number
} {
  return {
    total: pages.length,
    verified: pages.filter((p) => p.status === 'verified').length,
    stale: pages.filter((p) => p.status === 'stale').length,
    draft: pages.filter((p) => p.status === 'draft').length,
    orphans: findOrphanPages(pages).length
  }
}

export function getAdjacentPages(
  pageId: string,
  pages: WikiPage[]
): { prev: WikiPage | null; next: WikiPage | null } {
  const ordered: WikiPage[] = []
  for (const folder of FOLDERS) {
    for (const page of pages) {
      if (page.folder === folder) ordered.push(page)
    }
  }
  for (const page of pages) {
    if (!FOLDERS.includes(page.folder)) ordered.push(page)
  }
  const idx = ordered.findIndex((p) => p.id === pageId)
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null
  }
}

export function getRevisionBody(
  page: WikiPage,
  revId: string
): string {
  const rev = page.revisions.find((r) => r.id === revId)
  if (!rev) return page.body
  return rev.body || page.body
}

export function serializeInitialData(): string {
  const payload: WikiInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    folders: FOLDERS,
    members: MEMBERS,
    pages: SEED_PAGES
  }
  return JSON.stringify(payload)
}
