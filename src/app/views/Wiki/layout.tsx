import { getContext } from '#context'
import { getOrm, idStr } from '#db'
import { toMs } from '../../lib/format.ts'
import type { DateLike } from '../../lib/format.ts'
import type { WikiPageRecord, WikiRevisionRecord } from '#db'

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

function isoDate(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString().slice(0, 10) : ''
}

function mapRevision(row: WikiRevisionRecord): WikiRevision {
  return {
    id: row.rev_id || idStr(row.id),
    date: isoDate(row.created_at),
    authorId: idStr(row.author),
    note: row.note ?? '',
    body: row.body ?? ''
  }
}

function mapPage(
  row: WikiPageRecord,
  revisions: WikiRevision[]
): WikiPage {
  return {
    id: idStr(row.id),
    title: row.title ?? '',
    folder: row.folder ?? 'Start Here',
    authorId: idStr(row.author),
    status: row.status ?? 'verified',
    pinned: Boolean(row.pinned),
    banner: row.banner ?? '',
    updatedAt: isoDate(row.updated_at),
    isCustom: Boolean(row.is_custom),
    body: row.body ?? '',
    revisions
  }
}

async function loadWikiData() {
  const db = await getOrm()
  const [pageRows, revRows, memberRows] = await db.batch(
    db.select('wiki_page').orderBy('title', 'ASC'),
    db
      .select('wiki_revision')
      .orderBy('page', 'ASC')
      .orderBy('rev_order', 'ASC'),
    db.select('user').return((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      role: u.role,
      bio: u.bio,
      avatar: u.avatar,
      illustrated: u.illustrated
    }))
  )

  const revMap = new Map<string, WikiRevision[]>()
  for (const rev of revRows) {
    const pid = idStr(rev.page)
    const list = revMap.get(pid) ?? []
    list.push(mapRevision(rev))
    revMap.set(pid, list)
  }

  const allPages = pageRows.map((row) =>
    mapPage(row, revMap.get(idStr(row.id)) ?? [])
  )
  const members: Record<string, WikiMember> = {}
  for (const row of memberRows) {
    const id = idStr(row.id)
    members[id] = {
      id,
      name: row.name ?? '',
      handle: row.handle ?? '',
      role: row.role ?? '',
      bio: row.bio ?? '',
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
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
