import { Window } from '../Window/index.tsx'

interface Member {
  name: string
  handle: string
  role?: string
  avatar: string
  online?: boolean
  illustrated?: boolean
}

interface ThreadSummary {
  id: string
  num: string
  title: string
  preview: string
  author: Member
  time: string
  replies: number
  solved?: boolean
  unread?: boolean
  saved?: boolean
  active?: boolean
}

const MEMBERS: Record<string, Member> = {
  maya: {
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Author',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    online: true
  },
  daniel: {
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    online: true
  },
  hana: {
    name: 'Hana Sato',
    handle: '@hsato',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    online: true,
    illustrated: true
  },
  claire: {
    name: 'Claire Moreau',
    handle: '@cmoreau',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    name: 'Tomas Lind',
    handle: '@tlind',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    online: true,
    illustrated: true
  },
  nina: {
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const MOOD_IMAGE =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84'

const THREAD_LIST: ThreadSummary[] = [
  {
    id: 't-1496',
    num: '#1496',
    title:
      'Warm dark modes that still feel relaxing after eight hours',
    preview:
      'Why low-chroma espresso neutrals beat blue-slate glare every night.',
    author: MEMBERS.maya,
    time: '4m',
    replies: 5,
    solved: true,
    saved: true,
    active: true
  },
  {
    id: 't-1494',
    num: '#1494',
    title: 'Keeping sidebar focus transitions locked to 120Hz',
    preview:
      'Gliding with translate3d instead of animating CSS grid tracks.',
    author: MEMBERS.daniel,
    time: '28m',
    replies: 3,
    unread: true
  },
  {
    id: 't-1491',
    num: '#1491',
    title: 'Clean hanging reply trees without opaque patch boxes',
    preview:
      'Letting each non-last sibling draw its own tangent trunk rail.',
    author: MEMBERS.tomas,
    time: '1h',
    replies: 2,
    solved: true
  },
  {
    id: 't-1488',
    num: '#1488',
    title: 'Matching code-well polarity inside light themes',
    preview: 'Why dark bricks on bright paper break editorial calm.',
    author: MEMBERS.hana,
    time: '3h',
    replies: 2,
    unread: true,
    saved: true
  },
  {
    id: 't-1483',
    num: '#1483',
    title: 'Testing ivory and pure white contrast on matte monitors',
    preview:
      'Holding ink legible at forty percent daytime brightness.',
    author: MEMBERS.claire,
    time: '6h',
    replies: 2,
    solved: true
  }
]

const OP_CODE = `:root {
  --bg: #0e0b09;
  --panel-bg: rgba(21, 17, 14, 0.92);
  --surface: #1d1714;
  --ink: #f4efe8;
  --accent: #e59c4c;
}`

const DANIEL_CODE = `.comment-children > .comment-node {
  &:first-child > .branch-elbow { top: -18px; height: 35px; }
  &:not(:last-child) > .sibling-trunk { top: 5px; bottom: -18px; }
  &:last-child > .sibling-trunk { display: none; }
}`

function CollapseGlyph() {
  return (
    <span
      class='spine-pill'
      aria-hidden='true'
    >
      <svg
        class='ic-minus'
        width='9'
        height='9'
        viewBox='0 0 12 12'
        fill='none'
        stroke='currentColor'
        stroke-width='2'
        stroke-linecap='round'
      >
        <path d='M2.5 6h7' />
      </svg>
      <svg
        class='ic-plus'
        width='9'
        height='9'
        viewBox='0 0 12 12'
        fill='none'
        stroke='currentColor'
        stroke-width='2'
        stroke-linecap='round'
      >
        <path d='M6 2.5v7M2.5 6h7' />
      </svg>
    </span>
  )
}

export function ForumView() {
  return (
    <Window>
      <div
        class='forum'
        id='forum'
        data-zen='false'
      >
        <aside
          class='list-pane'
          id='list-pane'
          aria-label='Threads list'
        >
          <header class='list-head'>
            <div class='lh-copy'>
              <h2 id='list-heading'>Color &amp; Craft</h2>
              <span
                class='list-sub'
                id='list-count'
              >
                5
              </span>
            </div>
            <button
              type='button'
              class='close-drawer-btn'
              data-action='close-list'
              aria-label='Close list'
            >
              ×
            </button>
          </header>

          <div class='list-controls'>
            <div class='list-search'>
              <svg
                width='13'
                height='13'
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
                id='thread-filter-input'
                type='search'
                placeholder='Filter threads…'
                aria-label='Filter threads'
              />
            </div>

            <div
              class='list-tabs'
              id='list-tabs'
              role='tablist'
              aria-label='Thread filter'
            >
              <span
                class='tab-glider'
                id='tab-glider'
                aria-hidden='true'
              />
              <button
                type='button'
                class='lt-btn'
                data-list-filter='all'
                data-active='true'
              >
                All
              </button>
              <button
                type='button'
                class='lt-btn'
                data-list-filter='unread'
              >
                Unread
              </button>
              <button
                type='button'
                class='lt-btn'
                data-list-filter='solved'
              >
                Solved
              </button>
              <button
                type='button'
                class='lt-btn'
                data-list-filter='saved'
              >
                Saved
              </button>
            </div>
          </div>

          <div
            class='thread-queue'
            id='thread-queue'
          >
            <span
              class='queue-glider'
              id='queue-glider'
              aria-hidden='true'
            />

            {THREAD_LIST.map((t) => (
              <button
                key={t.id}
                type='button'
                class='queue-row'
                data-thread-id={t.id}
                data-solved={t.solved ? 'true' : 'false'}
                data-unread={t.unread ? 'true' : 'false'}
                data-saved={t.saved ? 'true' : 'false'}
                data-active={t.active ? 'true' : undefined}
              >
                <div class='qr-top'>
                  <span class='qr-num'>{t.num}</span>
                  <span class='qr-flags'>
                    {t.solved ? (
                      <span
                        class='qr-dot solved'
                        title='Solved'
                      />
                    ) : null}
                    {t.unread ? (
                      <span
                        class='qr-dot unread'
                        title='Unread'
                      />
                    ) : null}
                    {t.saved ? (
                      <span
                        class='qr-dot saved'
                        title='Saved'
                      />
                    ) : null}
                  </span>
                  <time>{t.time}</time>
                </div>
                <strong class='qr-title'>{t.title}</strong>
                <p class='qr-preview'>{t.preview}</p>
                <div class='qr-foot'>
                  <img
                    src={t.author.avatar}
                    alt=''
                    class={t.author.illustrated ? 'is-illus' : ''}
                  />
                  <span>{t.author.name}</span>
                  <span
                    class='qr-replies'
                    data-reply-count={t.id}
                  >
                    {t.replies}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p
            class='list-empty'
            id='list-empty'
            hidden
          >
            No matching threads.
          </p>
        </aside>

        <main
          class='reading-pane'
          id='reading-pane'
        >
          <header
            class='pane-bar'
            id='pane-bar'
            data-scrolled='false'
          >
            <div class='pb-left'>
              <button
                type='button'
                class='mobile-list-btn'
                data-action='open-list'
                aria-label='Open threads'
              >
                <svg
                  width='17'
                  height='17'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.9'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M4 7h16M4 12h16M4 17h10' />
                </svg>
              </button>

              <button
                type='button'
                class='pb-icon zen-desktop'
                id='zen-btn'
                aria-pressed='false'
                title='Focus mode (F)'
                aria-label='Toggle focus mode'
              >
                <svg
                  class='ic-expand'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M9 3v18' />
                </svg>
                <svg
                  class='ic-collapse'
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <rect
                    x='3'
                    y='3'
                    width='18'
                    height='18'
                    rx='3'
                  />
                  <path d='M9 3v18M14 9l3 3-3 3' />
                </svg>
              </button>

              <div class='pb-title-stack'>
                <span
                  class='pb-crumb'
                  id='pane-crumb'
                >
                  Color &amp; Craft · #1496
                </span>
                <span
                  class='pb-live-title'
                  id='pane-live-title'
                >
                  Warm dark modes that still feel relaxing after eight
                  hours
                </span>
              </div>

              <span
                class='pb-status'
                id='pane-status'
              >
                Solved
              </span>
            </div>

            <div class='pb-right'>
              <button
                type='button'
                class='pb-jump'
                id='jump-solution-btn'
              >
                Solution <kbd>H</kbd>
              </button>

              <button
                type='button'
                class='pb-icon pb-compose'
                data-action='new-thread'
                title='New thread (N)'
                aria-label='New thread'
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='2'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <path d='M12 5v14M5 12h14' />
                </svg>
              </button>

              <button
                type='button'
                class='pb-icon'
                id='watch-btn'
                aria-pressed='true'
                title='Watching thread'
                aria-label='Watch thread'
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                  stroke='currentColor'
                  stroke-width='1.6'
                  aria-hidden='true'
                >
                  <path d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' />
                  <path d='M10.3 21a1.94 1.94 0 0 0 3.4 0' />
                </svg>
              </button>

              <button
                type='button'
                class='pb-icon'
                id='bookmark-btn'
                aria-pressed='true'
                title='Saved'
                aria-label='Bookmark thread'
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                </svg>
              </button>

              <button
                type='button'
                class='pb-icon'
                id='copy-link-btn'
                title='Copy link'
                aria-label='Copy link'
              >
                <svg
                  width='15'
                  height='15'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.8'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
                  <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
                </svg>
              </button>
            </div>

            <div
              class='read-progress'
              id='read-progress'
              aria-hidden='true'
            />
          </header>

          <div
            class='thread-scroll'
            id='thread-scroll'
          >
            <div
              class='reading-column'
              id='reading-column'
            >
              <header
                class='thread-head'
                id='thread-head'
              >
                <h1 id='thread-title'>
                  Warm dark modes that still feel relaxing after eight
                  hours
                </h1>
                <div
                  class='thread-meta'
                  id='thread-meta'
                >
                  <span>5 replies</span>
                  <span aria-hidden='true'>·</span>
                  <span>4.1k views</span>
                  <span aria-hidden='true'>·</span>
                  <span>Updated 4m ago</span>
                </div>
              </header>

              <article
                class='comment-node op-node'
                id='thread-op'
              >
                <div class='comment-row'>
                  <div class='comment-gutter'>
                    <div class='av-wrap'>
                      <img
                        src={MEMBERS.maya.avatar}
                        alt={MEMBERS.maya.name}
                        class='avatar'
                      />
                      <span
                        class='dot-online'
                        aria-hidden='true'
                      />
                    </div>
                  </div>

                  <div class='comment-body'>
                    <div class='post-byline'>
                      <strong>{MEMBERS.maya.name}</strong>
                      <span class='role-tag'>Author</span>
                      <span class='handle'>
                        {MEMBERS.maya.handle}
                      </span>
                      <time>Dec 20 · 10:02 AM</time>
                    </div>

                    <div class='post-prose'>
                      <p>
                        Most dark themes feel impressive for five
                        seconds and tiring after an hour. Pure neon
                        accents over cold blue-slate fight for
                        attention on every line, while heavy brown
                        shadows quickly turn muddy and dull.
                      </p>

                      <figure class='post-figure'>
                        <img
                          src={MOOD_IMAGE}
                          alt='Warm sunlit living room with timber shadows'
                        />
                        <figcaption>
                          Clean dark surfaces behave like sunlit
                          timber: deep, quiet, and crisp enough that
                          warm highlights stay effortless.
                        </figcaption>
                      </figure>

                      <p>
                        What finally clicked for us was anchoring the
                        outer frame deep and clean, separating panels
                        by subtle value steps instead of noisy
                        textures, and limiting our warm caramel accent
                        strictly to active focus states:
                      </p>

                      <div class='code-wrap'>
                        <div class='code-top'>
                          <span>espresso.css</span>
                          <button
                            type='button'
                            class='copy-code-btn'
                          >
                            Copy
                          </button>
                        </div>
                        <pre>
                          <code data-lang='css'>{OP_CODE}</code>
                        </pre>
                      </div>

                      <p>
                        Open Appearance (<code>T</code>) in the bottom
                        rail to compare{' '}
                        <strong>Espresso</strong> against{' '}
                        <strong>OLED Black</strong>,{' '}
                        <strong>Graphite</strong>,{' '}
                        <strong>Pine</strong>, and four matching
                        daylight themes.
                      </p>
                    </div>

                    <div class='post-actions'>
                      <button
                        type='button'
                        class='vote-btn'
                        data-action='upvote'
                        aria-pressed='true'
                      >
                        <svg
                          width='14'
                          height='14'
                          viewBox='0 0 24 24'
                          fill='none'
                          stroke='currentColor'
                          stroke-width='2.2'
                          stroke-linecap='round'
                          stroke-linejoin='round'
                          aria-hidden='true'
                        >
                          <path d='m18 15-6-6-6 6' />
                        </svg>
                        <span>214</span>
                      </button>
                      <button
                        type='button'
                        class='react-btn'
                        aria-pressed='true'
                      >
                        ☕ <span>41</span>
                      </button>
                      <button
                        type='button'
                        class='react-btn'
                        aria-pressed='false'
                      >
                        ✨ <span>26</span>
                      </button>
                      <button
                        type='button'
                        class='plain-act'
                        data-action='reply-top'
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              <div class='replies-divider'>
                <span id='replies-label'>5 replies</span>
                <span
                  class='rd-line'
                  aria-hidden='true'
                />
                <div class='rd-sort'>
                  <button
                    type='button'
                    class='sort-chip'
                    data-action='collapse-all'
                  >
                    Collapse all
                  </button>
                  <button
                    type='button'
                    class='sort-chip'
                    data-sort='oldest'
                    data-active='true'
                  >
                    Oldest
                  </button>
                  <button
                    type='button'
                    class='sort-chip'
                    data-sort='newest'
                  >
                    Newest
                  </button>
                </div>
              </div>

              <div
                class='replies-container'
                id='replies-container'
              >
                <article
                  class='comment-node is-solution'
                  id='accepted-solution'
                  data-collapsed='false'
                >
                  <div class='comment-row'>
                    <div class='comment-gutter'>
                      <div class='av-wrap'>
                        <img
                          src={MEMBERS.hana.avatar}
                          alt={MEMBERS.hana.name}
                          class='avatar is-illus'
                        />
                        <span
                          class='dot-online'
                          aria-hidden='true'
                        />
                      </div>
                    </div>

                    <div class='comment-body'>
                      <div class='post-byline'>
                        <strong>{MEMBERS.hana.name}</strong>
                        <span class='handle'>
                          {MEMBERS.hana.handle}
                        </span>
                        <time>10:42 AM</time>
                        <span class='accepted-flag'>
                          <svg
                            width='11'
                            height='11'
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            stroke-width='2.8'
                            stroke-linecap='round'
                            stroke-linejoin='round'
                            aria-hidden='true'
                          >
                            <path d='m5 12 5 5L20 7' />
                          </svg>
                          Accepted answer
                        </span>
                      </div>

                      <div class='post-prose'>
                        <p>
                          Drop background film grain and keep
                          saturation low on dark surfaces. Your eye
                          reads clean luminance steps instantly — and
                          the moment you put warm cream ink on deep
                          roasted charcoal instead of pure white on
                          gray, night reading stops feeling clinical.
                        </p>
                      </div>

                      <div class='post-actions'>
                        <button
                          type='button'
                          class='vote-btn'
                          data-action='upvote'
                          aria-pressed='false'
                        >
                          <svg
                            width='14'
                            height='14'
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            stroke-width='2.2'
                            stroke-linecap='round'
                            stroke-linejoin='round'
                            aria-hidden='true'
                          >
                            <path d='m18 15-6-6-6 6' />
                          </svg>
                          <span>86</span>
                        </button>
                        <button
                          type='button'
                          class='plain-act'
                          data-action='inline-reply'
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  </div>
                </article>

                <article
                  class='comment-node has-children'
                  data-collapsed='false'
                >
                  <div class='comment-row'>
                    <div class='comment-gutter'>
                      <div class='av-wrap'>
                        <img
                          src={MEMBERS.daniel.avatar}
                          alt={MEMBERS.daniel.name}
                          class='avatar'
                        />
                        <span
                          class='dot-online'
                          aria-hidden='true'
                        />
                      </div>
                      <button
                        type='button'
                        class='spine-btn'
                        data-action='toggle-collapse'
                        aria-label='Toggle thread by Daniel Okafor'
                        title='Click line to fold'
                      >
                        <CollapseGlyph />
                        <span
                          class='spine-segment'
                          aria-hidden='true'
                        />
                      </button>
                    </div>

                    <div class='comment-body'>
                      <div class='post-byline'>
                        <strong>{MEMBERS.daniel.name}</strong>
                        <span class='role-tag subtle'>
                          Maintainer
                        </span>
                        <span class='handle'>
                          {MEMBERS.daniel.handle}
                        </span>
                        <time>11:04 AM</time>
                      </div>

                      <div class='post-prose'>
                        <p>
                          Clean reply guide lines help just as much as
                          color choice. Letting each non-last sibling
                          draw its own tangent trunk removes
                          overlapping alpha seams and works
                          identically on OLED and Pure White:
                        </p>
                        <div class='code-wrap'>
                          <div class='code-top'>
                            <span>thread-lines.css</span>
                            <button
                              type='button'
                              class='copy-code-btn'
                            >
                              Copy
                            </button>
                          </div>
                          <pre>
                            <code data-lang='css'>{DANIEL_CODE}</code>
                          </pre>
                        </div>
                      </div>

                      <div class='post-actions'>
                        <button
                          type='button'
                          class='vote-btn'
                          data-action='upvote'
                          aria-pressed='false'
                        >
                          <svg
                            width='14'
                            height='14'
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            stroke-width='2.2'
                            stroke-linecap='round'
                            stroke-linejoin='round'
                            aria-hidden='true'
                          >
                            <path d='m18 15-6-6-6 6' />
                          </svg>
                          <span>38</span>
                        </button>
                        <button
                          type='button'
                          class='react-btn'
                          aria-pressed='false'
                        >
                          ☕ <span>14</span>
                        </button>
                        <button
                          type='button'
                          class='plain-act'
                          data-action='inline-reply'
                        >
                          Reply
                        </button>
                        <button
                          type='button'
                          class='collapse-inline'
                          data-action='toggle-collapse'
                        >
                          Hide 3 replies
                        </button>
                      </div>

                      <button
                        type='button'
                        class='collapsed-stub'
                        data-action='toggle-collapse'
                      >
                        <span
                          class='stub-icon'
                          aria-hidden='true'
                        >
                          +
                        </span>
                        <span class='stub-text'>Show 3 replies</span>
                      </button>
                    </div>
                  </div>

                  <div class='children-collapse'>
                    <div class='children-clip'>
                      <div class='comment-children'>
                        <article
                          class='comment-node has-children is-child'
                          data-collapsed='false'
                        >
                          <button
                            type='button'
                            class='branch-elbow'
                            data-action='toggle-collapse'
                            aria-label='Collapse parent branch'
                          />
                          <button
                            type='button'
                            class='sibling-trunk'
                            data-action='toggle-collapse'
                            aria-label='Collapse parent branch'
                          />

                          <div class='comment-row'>
                            <div class='comment-gutter'>
                              <div class='av-wrap'>
                                <img
                                  src={MEMBERS.tomas.avatar}
                                  alt={MEMBERS.tomas.name}
                                  class='avatar sm is-illus'
                                />
                                <span
                                  class='dot-online sm'
                                  aria-hidden='true'
                                />
                              </div>
                              <button
                                type='button'
                                class='spine-btn'
                                data-action='toggle-collapse'
                                aria-label='Toggle thread by Tomas Lind'
                                title='Click line to fold'
                              >
                                <CollapseGlyph />
                                <span
                                  class='spine-segment'
                                  aria-hidden='true'
                                />
                              </button>
                            </div>

                            <div class='comment-body'>
                              <div class='post-byline'>
                                <strong>{MEMBERS.tomas.name}</strong>
                                <span class='handle'>
                                  {MEMBERS.tomas.handle}
                                </span>
                                <time>11:15 AM</time>
                              </div>

                              <div class='post-prose'>
                                <p>
                                  Giving every theme its own
                                  calibrated code-well surface made
                                  the biggest visual jump for me.
                                  Light modes finally read like crisp
                                  printed documentation instead of
                                  dark boxes stuck onto white paper.
                                </p>
                              </div>

                              <div class='post-actions'>
                                <button
                                  type='button'
                                  class='vote-btn'
                                  data-action='upvote'
                                  aria-pressed='true'
                                >
                                  <svg
                                    width='14'
                                    height='14'
                                    viewBox='0 0 24 24'
                                    fill='none'
                                    stroke='currentColor'
                                    stroke-width='2.2'
                                    stroke-linecap='round'
                                    stroke-linejoin='round'
                                    aria-hidden='true'
                                  >
                                    <path d='m18 15-6-6-6 6' />
                                  </svg>
                                  <span>22</span>
                                </button>
                                <button
                                  type='button'
                                  class='plain-act'
                                  data-action='inline-reply'
                                >
                                  Reply
                                </button>
                                <button
                                  type='button'
                                  class='collapse-inline'
                                  data-action='toggle-collapse'
                                >
                                  Hide 1 reply
                                </button>
                              </div>

                              <button
                                type='button'
                                class='collapsed-stub'
                                data-action='toggle-collapse'
                              >
                                <span
                                  class='stub-icon'
                                  aria-hidden='true'
                                >
                                  +
                                </span>
                                <span class='stub-text'>
                                  Show 1 reply
                                </span>
                              </button>
                            </div>
                          </div>

                          <div class='children-collapse'>
                            <div class='children-clip'>
                              <div class='comment-children'>
                                <article
                                  class='comment-node is-child'
                                  data-collapsed='false'
                                >
                                  <button
                                    type='button'
                                    class='branch-elbow'
                                    data-action='toggle-collapse'
                                    aria-label='Collapse parent branch'
                                  />
                                  <button
                                    type='button'
                                    class='sibling-trunk'
                                    data-action='toggle-collapse'
                                    aria-label='Collapse parent branch'
                                  />

                                  <div class='comment-row'>
                                    <div class='comment-gutter'>
                                      <img
                                        src={MEMBERS.maya.avatar}
                                        alt={MEMBERS.maya.name}
                                        class='avatar sm'
                                      />
                                    </div>

                                    <div class='comment-body'>
                                      <div class='post-byline'>
                                        <strong>
                                          {MEMBERS.maya.name}
                                        </strong>
                                        <span class='role-tag'>
                                          Author
                                        </span>
                                        <span class='handle'>
                                          {MEMBERS.maya.handle}
                                        </span>
                                        <time>11:21 AM</time>
                                      </div>

                                      <div class='post-prose'>
                                        <p>
                                          Agreed — and trimming the
                                          theme list down to eight
                                          carefully dialed options
                                          beats fourteen muddy ones.
                                        </p>
                                      </div>

                                      <div class='post-actions'>
                                        <button
                                          type='button'
                                          class='vote-btn'
                                          data-action='upvote'
                                          aria-pressed='false'
                                        >
                                          <svg
                                            width='14'
                                            height='14'
                                            viewBox='0 0 24 24'
                                            fill='none'
                                            stroke='currentColor'
                                            stroke-width='2.2'
                                            stroke-linecap='round'
                                            stroke-linejoin='round'
                                            aria-hidden='true'
                                          >
                                            <path d='m18 15-6-6-6 6' />
                                          </svg>
                                          <span>15</span>
                                        </button>
                                        <button
                                          type='button'
                                          class='plain-act'
                                          data-action='inline-reply'
                                        >
                                          Reply
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </article>
                              </div>
                            </div>
                          </div>
                        </article>

                        <article
                          class='comment-node is-child'
                          data-collapsed='false'
                        >
                          <button
                            type='button'
                            class='branch-elbow'
                            data-action='toggle-collapse'
                            aria-label='Collapse parent branch'
                          />
                          <button
                            type='button'
                            class='sibling-trunk'
                            data-action='toggle-collapse'
                            aria-label='Collapse parent branch'
                          />

                          <div class='comment-row'>
                            <div class='comment-gutter'>
                              <img
                                src={MEMBERS.claire.avatar}
                                alt={MEMBERS.claire.name}
                                class='avatar sm'
                              />
                            </div>

                            <div class='comment-body'>
                              <div class='post-byline'>
                                <strong>{MEMBERS.claire.name}</strong>
                                <span class='handle'>
                                  {MEMBERS.claire.handle}
                                </span>
                                <time>11:28 AM</time>
                              </div>

                              <div class='post-prose'>
                                <p>
                                  <strong>Cream</strong> during the
                                  morning and{' '}
                                  <strong>Espresso</strong> at night
                                  is honestly the cleanest pairing I
                                  have worked in all year.
                                </p>
                              </div>

                              <div class='post-actions'>
                                <button
                                  type='button'
                                  class='vote-btn'
                                  data-action='upvote'
                                  aria-pressed='false'
                                >
                                  <svg
                                    width='14'
                                    height='14'
                                    viewBox='0 0 24 24'
                                    fill='none'
                                    stroke='currentColor'
                                    stroke-width='2.2'
                                    stroke-linecap='round'
                                    stroke-linejoin='round'
                                    aria-hidden='true'
                                  >
                                    <path d='m18 15-6-6-6 6' />
                                  </svg>
                                  <span>27</span>
                                </button>
                                <button
                                  type='button'
                                  class='plain-act'
                                  data-action='inline-reply'
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    </div>
                  </div>
                </article>
              </div>

              <section
                class='composer'
                id='composer'
                aria-label='Post a reply'
              >
                <div class='comp-top'>
                  <div class='comp-who'>
                    <img
                      src={MEMBERS.nina.avatar}
                      alt={MEMBERS.nina.name}
                      class='avatar xs'
                    />
                    <span>
                      Reply as <strong>Nina Alvarez</strong>
                    </span>
                  </div>
                  <div
                    class='comp-tabs'
                    role='tablist'
                  >
                    <button
                      type='button'
                      class='ct-btn'
                      data-comp-mode='write'
                      data-active='true'
                    >
                      Write
                    </button>
                    <button
                      type='button'
                      class='ct-btn'
                      data-comp-mode='preview'
                    >
                      Preview
                    </button>
                  </div>
                </div>

                <textarea
                  id='reply-input'
                  rows={4}
                  placeholder='Write a reply… supports **bold**, *italic*, `code`, and > quotes'
                  aria-label='Reply text'
                />
                <div
                  class='reply-preview post-prose'
                  id='reply-preview'
                  hidden
                />

                <footer class='comp-foot'>
                  <span class='comp-hint'>
                    Ctrl/Cmd + Enter to post
                  </span>
                  <button
                    type='button'
                    class='post-submit'
                    id='post-reply-btn'
                  >
                    Post reply
                  </button>
                </footer>
              </section>
            </div>
          </div>
        </main>

        <div
          class='modal-backdrop'
          id='new-thread-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='nt-heading'
        >
          <form
            class='nt-box'
            id='new-thread-form'
          >
            <div class='nt-head'>
              <h3 id='nt-heading'>New thread</h3>
              <button
                type='button'
                class='nt-close'
                data-action='close-new-thread'
                aria-label='Close'
              >
                ×
              </button>
            </div>

            <div class='nt-body'>
              <input
                id='nt-title'
                type='text'
                placeholder='Clear, specific title…'
                required
              />
              <textarea
                id='nt-body'
                rows={5}
                placeholder='Write your message… supports **bold**, `code`, and > quotes'
                required
              />
            </div>

            <div class='nt-foot'>
              <button
                type='button'
                class='nt-cancel'
                data-action='close-new-thread'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nt-submit'
              >
                Publish
              </button>
            </div>
          </form>
        </div>

        <div
          class='drawer-scrim'
          id='drawer-scrim'
          hidden
        />

        <div
          class='palette-backdrop'
          id='palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Command palette'
        >
          <div class='palette-box'>
            <div class='pal-input-row'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.85'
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
                id='palette-input'
                type='text'
                placeholder='Jump to thread, action, or music…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='pal-list'
              id='palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export const route = '/forum'

export default ForumView
