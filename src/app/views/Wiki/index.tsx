import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import { Aside, AsideHead } from './Aside/index.tsx'
import * as browser from './browser.ts'
import {
  SEED_PAGES,
  getHealthStats,
  serializeInitialData
} from './data.ts'
import { Editor } from './Editor/index.tsx'
import { Graph } from './Graph/index.tsx'
import { History } from './History/index.tsx'
import { Home } from './Home/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { Sidebar, SidebarHead } from './Sidebar/index.tsx'
import * as documentCss from './Document/style.css'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export const route = '/wiki'

export function WikiView() {
  const health = getHealthStats(SEED_PAGES)
  const pinnedPages = SEED_PAGES.filter((p) => p.pinned)
  const stalePages = SEED_PAGES.filter((p) => p.status === 'stale')
  const recentPages = SEED_PAGES.slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5)

  return (
    <Shell>
      <div
        class={css.root}
        id='wiki'
        data-view='home'
        data-reader-font='sans'
        data-init={serializeInitialData()}
      >
        <Window
          sidebarHead={<SidebarHead />}
          sidebar={<Sidebar />}
          topbar={<Topbar />}
          asideHead={<AsideHead />}
          aside={<Aside recentPages={recentPages} />}
        >
          <Home
            health={health}
            pinnedPages={pinnedPages}
            stalePages={stalePages}
          />

          <div
            class={css.stage}
            id='wk-view-read'
            onscroll={browser.syncReaderProgress}
            hidden
          >
            <article
              class={documentCss.docWrap}
              id='wk-doc-mount'
              onclick={browser.handleClick}
              onchange={browser.handleChange}
            />
          </div>

          <Editor />

          <History />

          <Graph />
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}

export default WikiView
