import { WindowHeader } from '../../Window/index.tsx'
import { buildHomeHref, type HomeFilter, type HomeQueryState } from '../href.ts'
import * as topbarBrowser from './browser.ts'
import * as css from './style.css'

const TABS: { id: HomeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'talk', label: 'Talk' },
  { id: 'read', label: 'Read' },
  { id: 'gather', label: 'Gather' },
  { id: 'editions', label: 'Editions' }
]

export function Topbar({
  query = { filter: 'all', q: '' }
}: {
  query?: HomeQueryState
}) {
  return (
    <WindowHeader
      actions={
        <button
          type='button'
          class={css.htBriefBtn}
          title='Play morning audio briefing'
          onclick={topbarBrowser.toggleBrief}
        >
          <span aria-hidden='true'>▶</span>
          <span>Briefing</span>
        </button>
      }
    >
      <div class={css.htLeft}>
        <span class={css.htHeading}>Home</span>
        <nav
          class={css.tabs}
          id='home-tabs'
          aria-label='Filter community pulse'
        >
          {TABS.map((tab) => {
            const active = query.filter === tab.id
            return (
              <a
                key={tab.id}
                href={buildHomeHref(query, { filter: tab.id })}
                class={css.htTab}
                data-home-filter={tab.id}
                data-active={active ? 'true' : undefined}
                aria-current={active ? 'page' : undefined}
              >
                {tab.label}
              </a>
            )
          })}
        </nav>
      </div>
    </WindowHeader>
  )
}
