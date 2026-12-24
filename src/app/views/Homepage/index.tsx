export const route = '/'

import {
  closeWindowDrawers,
  openWindowAside
} from '../Window/browser.ts'
import { Window } from '../Window/index.tsx'
import {
  onAsideTabClick,
  onBriefClick,
  onClearCatchupClick,
  onDoneCatchupClick,
  onFilterInput,
  onFilterTabClick,
  onMemberClick,
  onMemberPopClick,
  onPlayClick,
  onRsvpClick,
  onSaveClick,
  onSavedListClick
} from './browser.ts'

interface PulseItem {
  id: string
  app: string
  appHref: string
  group: 'talk' | 'read' | 'gather' | 'editions'
  title: string
  excerpt: string
  author: string
  authorId: string
  avatar: string
  illus?: boolean
  time: string
  href: string
  meta: string
  image?: string
  audioTrack?: number
  progress?: number
  statusTag?: { label: string; tone: 'done' | 'warn' | 'live' }
}

interface CatchupItem {
  id: string
  app: string
  text: string
  time: string
  href: string
}

interface SpaceTile {
  label: string
  href: string
  note: string
  tone?: 'live' | 'accent'
}

interface MemberMini {
  id: string
  name: string
  handle: string
  role: string
  note: string
  avatar: string
  illus?: boolean
}

const MEMBERS: MemberMini[] = [
  {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    note: 'Hosting the evening lo-fi theater and writing on quiet typography.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    note: 'Working on local-first storage specs and browser compositor speed.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    note: 'Tracking European rail coverage, accessibility, and privacy norms.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    note: 'Calibrating daylight themes and optical serif proportions.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    note: 'Indie zines, CSS grid geometry, and split-screen racers.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  }
]

const PULSE_ITEMS: PulseItem[] = [
  {
    id: 'p-news-1',
    app: 'News',
    appHref: '/news',
    group: 'editions',
    title:
      'Sea walls are losing the math across Europe’s winter coastlines',
    excerpt:
      'Engineers from Rotterdam to Hull say compounding tides are forcing cities to pair concrete barriers with managed retreat.',
    author: 'Nina Alvarez',
    authorId: 'claire',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    time: '18m ago',
    href: '/news',
    meta: '7 min · Front Page',
    image:
      'https://images.unsplash.com/photo-1677940765548-f8f0459169be?auto=format&fit=crop&w=900&q=80',
    audioTrack: 0,
    statusTag: { label: 'Developing', tone: 'live' }
  },
  {
    id: 'p-forum-1',
    app: 'Forum',
    appHref: '/forum',
    group: 'talk',
    title:
      'Should member directory cards hide city and timezone by default?',
    excerpt:
      'Consensus is leaning toward opt-in city visibility so new arrivals never have to hunt through privacy settings on day one.',
    author: 'Claire Moreau',
    authorId: 'claire',
    avatar: MEMBERS[2].avatar,
    time: '42m ago',
    href: '/forum',
    meta: '19 replies · Q&A'
  },
  {
    id: 'p-blog-1',
    app: 'Blog',
    appHref: '/blog',
    group: 'read',
    title:
      'Designing dark reading surfaces that stay quiet for hours',
    excerpt:
      'Lowering surface contrast, retiring static noise overlays, and choosing warm highlights cuts late-night eye fatigue dramatically.',
    author: 'Maya Lin',
    authorId: 'maya',
    avatar: MEMBERS[0].avatar,
    time: '2h ago',
    href: '/blog',
    meta: '6 min read · Blog',
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'p-social-1',
    app: 'Social',
    appHref: '/social',
    group: 'talk',
    title: 'Short note from Tomas Lind',
    excerpt:
      'Finished pulling all 59 themes into one isolated picker with zero duplicated CSS. Switching between Broadsheet and Vapor in one click feels unreal.',
    author: 'Tomas Lind',
    authorId: 'tomas',
    avatar: MEMBERS[4].avatar,
    illus: true,
    time: '3h ago',
    href: '/social',
    meta: 'Stream · 4 replies'
  },
  {
    id: 'p-wiki-1',
    app: 'Wiki',
    appHref: '/wiki',
    group: 'read',
    title:
      'Moderation & Conflict Care needs quarterly re-verification',
    excerpt:
      'Last reviewed in August 2026. Stewards flagged anonymous Q&A handling steps for quick review before the January townhall.',
    author: 'Claire Moreau',
    authorId: 'claire',
    avatar: MEMBERS[2].avatar,
    time: '5h ago',
    href: '/wiki',
    meta: 'Handbook · v1',
    statusTag: { label: 'Needs review', tone: 'warn' }
  },
  {
    id: 'p-store-1',
    app: 'Marketplace',
    appHref: '/marketplace',
    group: 'editions',
    title:
      'Ashes of Neon hit an all-time low with DRM-free offline installer',
    excerpt:
      '35% off through the end of the week. Verified 45fps on handhelds with zero third-party launcher.',
    author: 'Kurogane Interactive',
    authorId: 'daniel',
    avatar: MEMBERS[1].avatar,
    time: '7h ago',
    href: '/marketplace',
    meta: 'Score 94 · -35%',
    image:
      'https://images.unsplash.com/photo-1672872476232-da16b45c9001?auto=format&fit=crop&w=900&q=80',
    statusTag: { label: 'DRM-Free', tone: 'done' }
  },
  {
    id: 'p-event-1',
    app: 'Events',
    appHref: '/events',
    group: 'gather',
    title: 'Ambient Listening Session: Winter Tape Loops',
    excerpt:
      'Cameras off, low-bitrate friendly audio room tomorrow evening with felted piano, rain recordings, and quiet text chat.',
    author: 'Daniel Okafor',
    authorId: 'daniel',
    avatar: MEMBERS[1].avatar,
    time: 'Tomorrow',
    href: '/events',
    meta: 'Virtual · Free',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    audioTrack: 1
  }
]

const CATCHUP_ITEMS: CatchupItem[] = [
  {
    id: 'c-1',
    app: 'Forum',
    text: 'Daniel replied to your thread on opt-out member cards.',
    time: '14m',
    href: '/forum'
  },
  {
    id: 'c-2',
    app: 'Hangouts',
    text: 'Maya opened Late-Night Lo-Fi Study Theater.',
    time: '32m',
    href: '/hangouts'
  },
  {
    id: 'c-3',
    app: 'Events',
    text: 'Reminder: Winter Tape Loops starts tomorrow evening.',
    time: '2h',
    href: '/events'
  },
  {
    id: 'c-4',
    app: 'Wiki',
    text: 'Moderation & Conflict Care passed 90 days since last verify.',
    time: '5h',
    href: '/wiki'
  }
]

const SPACES: SpaceTile[] = [
  { label: 'Forum', href: '/forum', note: '19 active threads' },
  {
    label: 'Chat',
    href: '/chat',
    note: '3 rooms active',
    tone: 'accent'
  },
  { label: 'Social', href: '/social', note: 'Chronological' },
  { label: 'Blog', href: '/blog', note: '7 posts' },
  { label: 'Events', href: '/events', note: 'Dec 25 next up' },
  {
    label: 'Hangouts',
    href: '/hangouts',
    note: 'Live now',
    tone: 'live'
  },
  { label: 'Wiki', href: '/wiki', note: '10 docs · 1 stale' },
  { label: 'News', href: '/news', note: 'Morning edition' },
  { label: 'Marketplace', href: '/marketplace', note: 'Fair deals & trades' }
]

export function HomeView() {
  const topbar = (
    <div class='home-topbar'>
      <div class='ht-left'>
        <span class='ht-heading'>Home</span>
        <div
          class='home-tabs'
          id='home-tabs'
          role='tablist'
          aria-label='Filter community pulse'
        >
          <span
            class='home-tab-glider'
            id='home-tab-glider'
            aria-hidden='true'
          />
          <button
            type='button'
            class='ht-tab'
            data-home-filter='all'
            data-active='true'
            onclick={onFilterTabClick}
          >
            All
          </button>
          <button
            type='button'
            class='ht-tab'
            data-home-filter='talk'
            onclick={onFilterTabClick}
          >
            Talk
          </button>
          <button
            type='button'
            class='ht-tab'
            data-home-filter='read'
            onclick={onFilterTabClick}
          >
            Read
          </button>
          <button
            type='button'
            class='ht-tab'
            data-home-filter='gather'
            onclick={onFilterTabClick}
          >
            Gather
          </button>
          <button
            type='button'
            class='ht-tab'
            data-home-filter='editions'
            onclick={onFilterTabClick}
          >
            Editions
          </button>
        </div>
      </div>

      <div class='ht-right'>
        <button
          type='button'
          class='ht-brief-btn'
          title='Play morning audio briefing'
          onclick={onBriefClick}
        >
          <span aria-hidden='true'>▶</span>
          <span>Briefing</span>
        </button>
        <button
          type='button'
          class='ht-drawer-btn'
          aria-label='Open catch up panel'
          onclick={openWindowAside}
        >
          <svg
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            stroke-width='1.8'
            stroke-linecap='round'
            aria-hidden='true'
          >
            <path d='M4 6h16M4 12h10M4 18h14' />
          </svg>
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class='home-aside-head'>
      <div
        class='ha-tabs'
        role='tablist'
      >
        <button
          type='button'
          class='ha-tab'
          data-aside-tab='catchup'
          data-active='true'
          onclick={onAsideTabClick}
        >
          Catch up{' '}
          <span
            class='ha-badge'
            id='home-catchup-badge'
          >
            {CATCHUP_ITEMS.length}
          </span>
        </button>
        <button
          type='button'
          class='ha-tab'
          data-aside-tab='saved'
          onclick={onAsideTabClick}
        >
          Saved{' '}
          <span
            class='ha-badge is-muted'
            id='home-saved-badge'
          >
            2
          </span>
        </button>
      </div>
      <button
        type='button'
        class='ha-close'
        aria-label='Close panel'
        onclick={closeWindowDrawers}
      >
        ×
      </button>
    </div>
  )

  const aside = (
    <div class='home-aside-body'>
      <div
        class='ha-panel'
        id='ha-panel-catchup'
      >
        <div class='ha-row-head'>
          <span class='home-label'>Private to you</span>
          <button
            type='button'
            class='ha-link-btn'
            onclick={onClearCatchupClick}
          >
            Mark all done
          </button>
        </div>
        <div
          class='catchup-list'
          id='home-catchup-list'
        >
          {CATCHUP_ITEMS.map((item) => (
            <div
              class='catchup-item'
              data-catchup-id={item.id}
            >
              <a
                href={item.href}
                class='ci-main'
              >
                <span class='ci-app'>{item.app}</span>
                <span class='ci-time'>{item.time}</span>
                <p>{item.text}</p>
              </a>
              <button
                type='button'
                class='ci-done'
                data-done-catchup={item.id}
                title='Mark done'
                aria-label={`Mark done: ${item.text}`}
                onclick={onDoneCatchupClick}
              >
                ✓
              </button>
            </div>
          ))}
        </div>
        <p
          class='ha-empty'
          id='home-catchup-empty'
          hidden
        >
          All caught up — enjoy a quiet evening.
        </p>
      </div>

      <div
        class='ha-panel'
        id='ha-panel-saved'
        hidden
      >
        <div class='ha-row-head'>
          <span class='home-label'>Bookmarks</span>
        </div>
        <div
          class='saved-mini-list'
          id='home-saved-list'
          onclick={onSavedListClick}
        />
      </div>

      <section class='home-people-box'>
        <div class='ha-row-head'>
          <span class='home-label'>Around today</span>
          <span class='hp-optout'>Opt-out</span>
        </div>
        <div class='hp-list'>
          {MEMBERS.map((m) => (
            <button
              type='button'
              class='hp-chip'
              data-member-card={JSON.stringify(m)}
              onclick={onMemberClick}
            >
              <img
                src={m.avatar}
                alt=''
                class={m.illus ? 'hp-avatar is-illus' : 'hp-avatar'}
              />
              <span>{m.name.split(' ')[0]}</span>
            </button>
          ))}
          <span class='hp-private'>+14 quiet</span>
        </div>
      </section>
    </div>
  )

  return (
    <Window
      topbar={topbar}
      asideHead={asideHead}
      aside={aside}
    >
      <div class='home-wrap'>
        <section class='home-hero'>
          <div class='hh-text'>
            <span
              class='hh-date'
              id='home-date'
            >
              Thursday, December 24, 2026
            </span>
            <h1 id='home-greeting'>Good evening, Nina</h1>
            <p>
              One quiet front door across your conversations, essays,
              calendar, watch parties, and handbook — strictly
              chronological, zero feed ranking.
            </p>
          </div>

          <div class='hh-search-wrap'>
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
              type='search'
              placeholder='Filter today’s updates…'
              aria-label='Filter home updates'
              oninput={onFilterInput}
            />
          </div>
        </section>

        <section
          class='home-live-duo'
          aria-label='Happening right now'
        >
          <article class='live-card'>
            <div class='lc-media'>
              <img
                src='https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80'
                alt='Late-Night Lo-Fi Study Theater'
              />
            </div>
            <div class='lc-body'>
              <div class='lc-top'>
                <span class='status-pill is-live'>
                  <i
                    class='live-dot'
                    aria-hidden='true'
                  />
                  WATCH PARTY
                </span>
                <span class='lc-meta'>18 here</span>
              </div>
              <h2>Late-Night Lo-Fi Study Theater</h2>
              <p>
                Quiet desk companion with Maya &amp; crew. Drop in
                muted or leave an emoji.
              </p>
              <div class='lc-actions'>
                <a
                  href='/hangouts'
                  class='btn-primary'
                >
                  Join room →
                </a>
                <button
                  type='button'
                  class='btn-ghost'
                  data-home-play='0'
                  onclick={onPlayClick}
                >
                  ▶ Listen
                </button>
              </div>
            </div>
          </article>

          <article class='live-card'>
            <div class='lc-media'>
              <img
                src='https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=900&q=80'
                alt='Winter Tape Loops gathering'
              />
            </div>
            <div class='lc-body'>
              <div class='lc-top'>
                <span class='status-pill is-accent'>NEXT EVENT</span>
                <span
                  class='lc-meta'
                  id='home-event-eta'
                >
                  Tomorrow · 19:00 UTC
                </span>
              </div>
              <h2>Ambient Listening Session: Winter Tape Loops</h2>
              <p>
                Low-bandwidth friendly audio room with gentle piano
                loops and live captions.
              </p>
              <div class='lc-actions'>
                <button
                  type='button'
                  class='btn-primary'
                  id='home-rsvp-btn'
                  aria-pressed='false'
                  onclick={onRsvpClick}
                >
                  RSVP going
                </button>
                <a
                  href='/events'
                  class='btn-ghost'
                >
                  Event details →
                </a>
              </div>
            </div>
          </article>
        </section>

        <section
          class='home-spaces'
          aria-label='Spaces'
        >
          <div class='hs-grid'>
            {SPACES.map((space) => (
              <a
                href={space.href}
                class='space-chip'
              >
                <span class='sc-name'>
                  {space.tone === 'live' ? (
                    <i
                      class='live-dot'
                      aria-hidden='true'
                    />
                  ) : null}
                  {space.label}
                </span>
                <span
                  class={
                    space.tone === 'accent'
                      ? 'sc-note is-accent'
                      : 'sc-note'
                  }
                >
                  {space.note}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section
          class='home-stream-section'
          aria-label='Recent updates'
        >
          <div class='hss-head'>
            <span class='home-label'>Chronological pulse</span>
            <span
              class='hss-count'
              id='home-pulse-count'
            >
              {PULSE_ITEMS.length} updates
            </span>
          </div>

          <div
            class='pulse-list'
            id='home-pulse-list'
          >
            {PULSE_ITEMS.map((item) => (
              <article
                class={
                  item.image ? 'pulse-row has-media' : 'pulse-row'
                }
                data-pulse-id={item.id}
                data-pulse-group={item.group}
                data-pulse-title={item.title}
                data-pulse-app={item.app}
                data-pulse-href={item.href}
              >
                <div class='pr-main'>
                  <div class='pr-top'>
                    <a
                      href={item.appHref}
                      class='pr-app'
                    >
                      {item.app}
                    </a>
                    <span
                      class='pr-dot'
                      aria-hidden='true'
                    >
                      ·
                    </span>
                    <span class='pr-meta'>{item.meta}</span>
                    {item.statusTag ? (
                      <span
                        class={`status-pill is-${item.statusTag.tone}`}
                      >
                        {item.statusTag.label}
                      </span>
                    ) : null}
                    <time class='pr-time'>{item.time}</time>
                  </div>

                  <h3>
                    <a href={item.href}>{item.title}</a>
                  </h3>

                  <p>{item.excerpt}</p>

                  {item.progress ? (
                    <div
                      class='pr-prog'
                      aria-label={`${item.progress}% read`}
                    >
                      <i style={`width:${item.progress}%`} />
                    </div>
                  ) : null}

                  <div class='pr-foot'>
                    <span class='pr-author'>
                      <img
                        src={item.avatar}
                        alt=''
                        class={
                          item.illus
                            ? 'pr-avatar is-illus'
                            : 'pr-avatar'
                        }
                      />
                      <span>{item.author}</span>
                    </span>

                    <div class='pr-actions'>
                      {typeof item.audioTrack === 'number' ? (
                        <button
                          type='button'
                          class='pr-act-btn'
                          data-home-play={String(item.audioTrack)}
                          title='Play in audio dock'
                          onclick={onPlayClick}
                        >
                          ▶ Listen
                        </button>
                      ) : null}
                      <button
                        type='button'
                        class='pr-save-btn'
                        data-home-save={item.id}
                        aria-pressed='false'
                        aria-label={`Save ${item.title}`}
                        onclick={onSaveClick}
                      >
                        <svg
                          width='14'
                          height='14'
                          viewBox='0 0 24 24'
                          fill='none'
                          stroke='currentColor'
                          stroke-width='1.8'
                          stroke-linecap='round'
                          stroke-linejoin='round'
                          aria-hidden='true'
                        >
                          <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {item.image ? (
                  <a
                    href={item.href}
                    class='pr-thumb'
                  >
                    <img
                      src={item.image}
                      alt=''
                      loading='lazy'
                    />
                  </a>
                ) : null}
              </article>
            ))}
          </div>

          <p
            class='pulse-empty'
            id='home-pulse-empty'
            hidden
          >
            No updates match that filter.
          </p>
        </section>
      </div>

      <div
        class='home-member-pop'
        id='home-member-pop'
        role='dialog'
        aria-label='Member card'
        onclick={onMemberPopClick}
        hidden
      />
    </Window>
  )
}

export default HomeView
