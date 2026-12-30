export const route = '/'

import Shell from '../Shell/index.tsx'
import { Window, WindowContext } from '../Window/index.tsx'
import { Aside, AsideTabs } from './Aside/index.tsx'
import * as browser from './browser.ts'
import { LiveDuo } from './LiveDuo/index.tsx'
import { Pulse } from './Pulse/index.tsx'
import * as api from './api.ts'
import { parseHomeQuery } from './href.ts'
import * as css from './style.css'
import { Topbar } from './Topbar/index.tsx'

export async function HomeView() {
  const query = parseHomeQuery()
  const spaces = await api.getSpaceTiles()
  const now = new Date()
  const hour = now.getHours()
  let salutation = 'Good evening'
  if (hour < 12) {
    salutation = 'Good morning'
  } else if (hour < 18) {
    salutation = 'Good afternoon'
  }
  const dateText = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(now)

  return (
    <Shell>
      <Window
        header={<Topbar query={query} />}
        context={
          <WindowContext
            label='Catch up panel'
            head={<AsideTabs />}
          >
            <Aside />
          </WindowContext>
        }
      >
        <div
          class={css.wrap}
          id='homepage'
          onload={browser.setupHomepage}
        >
          <section class={css.hero}>
            <div class={css.hhText}>
              <span
                class={css.hhDate}
                id='home-date'
              >
                {dateText}
              </span>
              <h1 id='home-greeting'>{salutation}, Nina</h1>
              <p>
                One quiet front door across your conversations,
                essays, calendar, watch parties, and handbook —
                strictly chronological, zero feed ranking.
              </p>
            </div>

            <form
              class={css.hhSearchWrap}
              method='get'
              action='/'
            >
              {query.filter !== 'all' ? (
                <input
                  type='hidden'
                  name='filter'
                  value={query.filter}
                />
              ) : null}
              <svg
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.9'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <circle
                  cx='11'
                  cy='11'
                  r='7.5'
                />
                <path d='m20.5 20.5-4.1-4.1' />
              </svg>
              <input
                id='home-filter-input'
                name='q'
                type='search'
                value={query.q}
                placeholder='Filter today’s updates…'
                aria-label='Filter home updates'
              />
            </form>
          </section>

          <LiveDuo />

          <section aria-label='Spaces'>
            <div class={css.hsGrid}>
              {spaces.map((space) => (
                <a
                  href={space.href}
                  class={css.spaceChip}
                >
                  <span class={css.scName}>
                    {space.tone === 'live' ? (
                      <i
                        class={css.liveDot}
                        aria-hidden='true'
                      />
                    ) : null}
                    {space.label}
                  </span>
                  <span
                    class={css.scNote}
                    data-tone={
                      space.tone === 'accent' ? 'accent' : undefined
                    }
                  >
                    {space.note}
                  </span>
                </a>
              ))}
            </div>
          </section>

          <Pulse query={query} />
        </div>

        <div
          class={css.memberPop}
          id='home-member-pop'
          role='dialog'
          aria-label='Member card'
          onclick={browser.handleMemberCard}
          hidden
        />
      </Window>
    </Shell>
  )
}

export default HomeView
