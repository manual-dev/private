import { getContext } from '#context'
import { rawId, surql } from '#database'

import { CommandPalette } from '#sense'
import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import { CommitRevisionDialog } from './CommitRevisionDialog/index.tsx'
import { Editor } from './Editor/index.tsx'
import { Graph } from './Graph/index.tsx'
import { History } from './History/index.tsx'
import { Home } from './Home/index.tsx'
import { NewPageDialog } from './NewPageDialog/index.tsx'
import { ReadView } from './ReadPage/ReadView.tsx'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { WikiDiffMode } from './History/index.tsx'

type WikiStatus = 'verified' | 'stale' | 'draft'
type WikiViewMode = 'home' | 'read' | 'edit' | 'diff' | 'graph'
type WikiReaderFont = 'sans' | 'serif'

interface MemberRow {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus: number
}

interface PageRow {
  id: string
  title: string
  folder: string
  author_id: string
  status: WikiStatus
  pinned: number
  banner: string
  updated_at: string
  is_custom: number
  body: string
}

interface RevisionRow {
  id: string
  page_id: string
  rev_order: number
  date: string
  author_id: string
  note: string
  body: string
}

interface WikiMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus: boolean
}

interface WikiRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

interface WikiPage {
  id: string
  title: string
  folder: string
  authorId: string
  status: WikiStatus
  pinned: boolean
  banner: string
  updatedAt: string
  isCustom: boolean
  body: string
  revisions: WikiRevision[]
}

const WIKI_FONT_COOKIE = 'wk_font'

function readWikiFont(cookieHeader: string): WikiReaderFont {
  const parts = cookieHeader.split(';')
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=')
    if (rawKey === WIKI_FONT_COOKIE) {
      const val = decodeURIComponent(rest.join('='))
      return val === 'serif' ? 'serif' : 'sans'
    }
  }
  return 'sans'
}

function mapMember(row: Record<string, unknown>): WikiMember {
  return {
    id: rawId(row.id),
    name: String(row.name ?? ''),
    handle: String(row.handle ?? ''),
    role: String(row.role ?? ''),
    bio: String(row.bio ?? ''),
    avatar: String(row.avatar ?? ''),
    illus: row.illustrated === true || Number(row.illustrated) === 1 || Number(row.illus) === 1
  }
}

function mapRevision(row: Record<string, unknown>): WikiRevision {
  return {
    id: String(row.rev_id ?? rawId(row.id)),
    date: String(row.date ?? ''),
    authorId: rawId(row.author ?? row.author_id),
    note: String(row.note ?? ''),
    body: String(row.body ?? '')
  }
}

function mapPage(row: Record<string, unknown>, revisions: WikiRevision[]): WikiPage {
  return {
    id: rawId(row.id),
    title: String(row.title ?? ''),
    folder: String(row.folder ?? 'Start Here'),
    authorId: rawId(row.author ?? row.author_id),
    status: (row.status as WikiStatus) ?? 'verified',
    pinned: row.pinned === true || Number(row.pinned) === 1,
    banner: String(row.banner ?? ''),
    updatedAt: String(row.updated_at ?? ''),
    isCustom: row.is_custom === true || Number(row.is_custom) === 1,
    body: String(row.body ?? ''),
    revisions
  }
}

async function loadWikiData() {
  const [
    [pageRows, pageErr],
    [revRows, revErr],
    [memberRows, memberErr]
  ] = await Promise.all([
    surql<Record<string, unknown>>`SELECT * FROM wiki_page ORDER BY title ASC`,
    surql<Record<string, unknown>>`SELECT * FROM wiki_revision ORDER BY page_id ASC, rev_order ASC`,
    surql<Record<string, unknown>>`SELECT * FROM user`
  ])
  if (pageErr) {
    throw pageErr
  }
  if (revErr) {
    throw revErr
  }
  if (memberErr) {
    throw memberErr
  }

  const revMap = new Map<string, WikiRevision[]>()
  for (const rev of revRows) {
    const pid = rawId(rev.page ?? rev.page_id)
    const list = revMap.get(pid) ?? []
    list.push(mapRevision(rev))
    revMap.set(pid, list)
  }

  const allPages = pageRows.map((row) =>
    mapPage(row, revMap.get(rawId(row.id)) ?? [])
  )
  const members: Record<string, WikiMember> = {}
  for (const row of memberRows) {
    const m = mapMember(row)
    members[m.id] = m
  }
  const recentPages = [...allPages]
    .sort(
      (a, b) =>
        b.updatedAt.localeCompare(a.updatedAt) ||
        a.title.localeCompare(b.title)
    )
    .slice(0, 5)

  return { allPages, members, recentPages }
}

export async function WikiLayout({
  mode,
  pageId = ''
}: {
  mode: WikiViewMode
  pageId?: string
}) {
  const ctx = getContext()
  const url = new URL(ctx.request.url)
  const readerFont = readWikiFont(
    ctx.request.headers.get('cookie') ?? ''
  )
  const { allPages, members, recentPages } = await loadWikiData()

  const rawStatus = url.searchParams.get('status')
  const statusFilter: 'stale' | 'draft' | null =
    rawStatus === 'stale' || rawStatus === 'draft' ? rawStatus : null
  const focusId = url.searchParams.get('focus') ?? ''
  const rawScope = url.searchParams.get('scope')
  const selectedFrom = url.searchParams.get('from') ?? ''
  const selectedTo = url.searchParams.get('to') ?? ''
  const diffMode: WikiDiffMode =
    url.searchParams.get('mode') === 'side' ? 'side' : 'unified'

  const requiresPage =
    mode === 'read' || mode === 'edit' || mode === 'diff'
  let page: (typeof allPages)[number] | null = null
  if (requiresPage) {
    page = allPages.find((p) => p.id === pageId) ?? null
  } else if (mode === 'graph' && focusId) {
    page = allPages.find((p) => p.id === focusId) ?? null
  }

  const notFound = requiresPage && !page
  if (notFound) {
    ctx.statusCode = 404
  }

  const effectiveView: WikiViewMode = notFound ? 'home' : mode
  const routeMode = mode === 'home' ? Boolean(statusFilter) : true
  let graphScope: 'global' | 'local' = 'global'
  if (rawScope === 'global') {
    graphScope = 'global'
  } else if (page) {
    graphScope = 'local'
  }

  let content: unknown = null
  if (notFound) {
    content = (
      <div class={css.stage}>
        <div class={css.notFoundWrap}>
          <h2>Wiki page not found</h2>
          <p>This handbook page may have been moved or removed.</p>
          <a
            href='/wiki'
            class={css.actionGhost}
          >
            Back to overview
          </a>
        </div>
      </div>
    )
  } else if (effectiveView === 'home') {
    content = (
      <Home
        statusFilter={statusFilter}
        allPages={allPages}
        members={members}
      />
    )
  } else if (effectiveView === 'read' && page) {
    content = (
      <ReadView
        page={page}
        allPages={allPages}
        members={members}
      />
    )
  } else if (effectiveView === 'edit' && page) {
    content = (
      <Editor
        page={page}
        allPages={allPages}
        visible
      />
    )
  } else if (effectiveView === 'diff' && page) {
    content = (
      <History
        page={page}
        members={members}
        visible
        selectedFrom={selectedFrom}
        selectedTo={selectedTo}
        diffMode={diffMode}
      />
    )
  } else if (effectiveView === 'graph') {
    content = (
      <Graph
        focusPage={page}
        allPages={allPages}
        visible
        scope={graphScope}
      />
    )
  }

  return (
    <Shell>
      <div
        class={css.root}
        id='wiki'
        data-view={effectiveView}
        data-page-id={page?.id ?? ''}
        data-route-mode={routeMode ? 'true' : undefined}
        data-reader-font={readerFont}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Wiki sidebar'
              title='Wiki'
              count={allPages.length}
              countId='wk-tree-count'
            >
              <Sidebar
                pages={allPages}
                activeView={effectiveView}
                activePageId={page?.id ?? null}
              />
            </WindowSidebar>
          }
          header={
            <Topbar
              activeView={effectiveView}
              page={page}
              readerFont={readerFont}
            />
          }
          context={
            <WindowContext
              label='Page inspector'
              head={
                <AsideTabs
                  activeView={effectiveView}
                  page={page}
                  allPages={allPages}
                />
              }
            >
              <Aside
                recentPages={recentPages}
                activeView={effectiveView}
                page={page}
                allPages={allPages}
                members={members}
              />
            </WindowContext>
          }
        >
          {content}
        </Window>

        <NewPageDialog />
        <CommitRevisionDialog
          pageId={page?.id ?? ''}
          title={page?.title ?? ''}
          body={page?.body ?? ''}
        />
        <CommandPalette
          id='wk-palette'
          label='Search wiki and commands'
          placeholder='Search pages, headings, or body text…'
          openEvent='wiki:open-palette'
          items={[
            {
              id: 'new',
              label: 'Create new page',
              hint: 'Action',
              event: 'wiki:open-new',
              searchText: 'new wiki page create'
            },
            {
              id: 'graph',
              label: 'Open link graph',
              hint: 'View',
              href: '/wiki/graph',
              searchText: 'graph knowledge map links'
            }
          ]}
        />
        <div
          class={css.toast}
          id='wk-toast'
          role='status'
          aria-live='polite'
          hidden
        />
      </div>
    </Shell>
  )
}
