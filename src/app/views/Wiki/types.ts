export type WikiStatus = 'verified' | 'stale' | 'draft'
export type WikiViewMode = 'home' | 'read' | 'edit' | 'diff' | 'graph'
export type WikiTemplateId = 'blank' | 'guide' | 'rfc' | 'runbook'

export interface WikiMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

export interface WikiRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

export interface WikiPage {
  id: string
  title: string
  folder: string
  authorId: string
  status: WikiStatus
  pinned: boolean
  banner: string
  updatedAt: string
  isCustom?: boolean
  body: string
  revisions: WikiRevision[]
}

export interface WikiHeading {
  id: string
  level: 2 | 3
  text: string
}

export interface WikiBacklink {
  pageId: string
  title: string
  folder: string
  snippet: string
}

export interface WikiMention {
  pageId: string
  title: string
  folder: string
  snippet: string
}

export interface WikiDiffRow {
  kind: 'add' | 'del' | 'ctx'
  a: number | ''
  b: number | ''
  txt: string
}

export interface WikiDiffResult {
  rows: WikiDiffRow[]
  added: number
  removed: number
}

export interface WikiGraphNode {
  id: string
  title: string
  folder: string
  status: WikiStatus
  degree: number
  orphan: boolean
  x: number
  y: number
}

export interface WikiGraphEdge {
  source: string
  target: string
}

export interface WikiSearchHit {
  pageId: string
  title: string
  folder: string
  status: WikiStatus
  matchKind: 'title' | 'heading' | 'body'
  snippet: string
}

export interface WikiInitialPayload {
  currentUserId: string
  folders: string[]
  members: Record<string, WikiMember>
  pages: WikiPage[]
}
