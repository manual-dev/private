import Shell from '../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowSidebar
} from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { SEED_PAGES, serializeInitialData } from './data.ts'
import { Overlays } from './Overlays/index.tsx'
import { Sidebar } from './Sidebar/index.tsx'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

import type { WikiPage, WikiViewMode } from './data.ts'

export function getRecentWikiPages(
  pages: WikiPage[] = SEED_PAGES
): WikiPage[] {
  return pages
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5)
}

export function WikiLayout({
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
  const recentPages = getRecentWikiPages(SEED_PAGES)

  return (
    <Shell>
      <div
        class={css.root}
        id='wiki'
        data-view={activeView}
        data-page-id={page?.id ?? ''}
        data-route-mode={routeMode ? 'true' : undefined}
        data-reader-font='sans'
        data-init={serializeInitialData()}
        onload={browser.setupWiki}
      >
        <Window
          sidebar={
            <WindowSidebar
              label='Wiki sidebar'
              title='Wiki'
              count={SEED_PAGES.length}
              countId='wk-tree-count'
            >
              <Sidebar
                activeView={activeView}
                activePageId={page?.id ?? null}
              />
            </WindowSidebar>
          }
          header={<Topbar activeView={activeView} page={page} />}
          context={
            <WindowContext
              label='Page inspector'
              head={
                <AsideTabs
                  activeView={activeView}
                  page={page}
                  allPages={SEED_PAGES}
                />
              }
            >
              <Aside
                recentPages={recentPages}
                activeView={activeView}
                page={page}
                allPages={SEED_PAGES}
              />
            </WindowContext>
          }
        >
          {children}
        </Window>

        <Overlays />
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
