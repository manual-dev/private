import { getContext } from '#context'
import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { Overlays } from './Overlays/index.tsx'
import {
  listRecentWikiPages,
  listWikiMembers,
  listWikiPages,
  readWikiFont
} from './api.ts'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { WikiPage, WikiViewMode } from './types.ts'

export async function WikiLayout({
  activeView,
  page = null,
  routeMode = false,
  children
}: {
  activeView: WikiViewMode
  page?: WikiPage | null
  routeMode?: boolean
  children: unknown
}) {
  const { request } = getContext()
  const readerFont = readWikiFont(request.headers.get('cookie') ?? '')
  const [allPages, members, recentPages] = await Promise.all([
    listWikiPages(),
    listWikiMembers(),
    listRecentWikiPages(5)
  ])

  return (
    <Shell>
      <div
        class={css.root}
        id='wiki'
        data-view={activeView}
        data-page-id={page?.id ?? ''}
        data-route-mode={routeMode ? 'true' : undefined}
        data-reader-font={readerFont}
        onload={browser.setupWiki}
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
                activeView={activeView}
                activePageId={page?.id ?? null}
              />
            </WindowSidebar>
          }
          header={
            <Topbar
              activeView={activeView}
              page={page}
              readerFont={readerFont}
            />
          }
          context={
            <WindowContext
              label='Page inspector'
              head={
                <AsideTabs
                  activeView={activeView}
                  page={page}
                  allPages={allPages}
                />
              }
            >
              <Aside
                recentPages={recentPages}
                activeView={activeView}
                page={page}
                allPages={allPages}
                members={members}
              />
            </WindowContext>
          }
        >
          {children}
        </Window>

        <Overlays pages={allPages} activePage={page} />
      </div>
    </Shell>
  )
}

export function WikiNotFound() {
  return (
    <WikiLayout activeView='home' routeMode>
      <div class={css.stage}>
        <div
          style='max-width:520px;margin:64px auto;padding:24px;text-align:center'
        >
          <h2>Wiki page not found</h2>
          <p>This handbook page may have been moved or removed.</p>
          <a href='/wiki' class={css.ghostBtn}>
            Back to overview
          </a>
        </div>
      </div>
    </WikiLayout>
  )
}
