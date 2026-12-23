import { Window } from '../Window/index.tsx'

interface Member {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  status: 'online' | 'away' | 'offline'
  illustrated?: boolean
}

interface Channel {
  id: string
  name: string
  topic: string
  unread?: number
  liveCount?: number
  active?: boolean
}

interface DirectMessage {
  id: string
  memberId: string
  preview: string
  unread?: number
  typing?: boolean
}

const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    status: 'online'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    status: 'online'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    status: 'online',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    status: 'online'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    status: 'away',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Product',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    status: 'online'
  }
}

const CHANNELS: Channel[] = [
  {
    id: 'design-systems',
    name: 'design-systems',
    topic: 'Color tokens, spacing rhythm, and surface polarity',
    active: true
  },
  {
    id: 'general',
    name: 'general',
    topic: 'Daily check-ins, team notes, and quick updates',
    unread: 2
  },
  {
    id: 'engineering',
    name: 'engineering',
    topic: 'Rendering performance, CSS nesting, and reviews',
    unread: 4
  },
  {
    id: 'show-and-tell',
    name: 'show-and-tell',
    topic: 'Work in progress and shipped screenshots'
  },
  {
    id: 'critique',
    name: 'critique',
    topic: 'Honest peer feedback on live screens',
    liveCount: 4
  }
]

const DIRECT_MESSAGES: DirectMessage[] = [
  {
    id: 'dm-maya',
    memberId: 'maya',
    preview: 'Sent the updated swatches'
  },
  {
    id: 'dm-claire',
    memberId: 'claire',
    preview: 'typing…',
    typing: true
  },
  {
    id: 'dm-daniel',
    memberId: 'daniel',
    preview: 'Scrollbars look sharp now',
    unread: 1
  },
  {
    id: 'dm-hana',
    memberId: 'hana',
    preview: 'Pushed the light code wells'
  }
]

const PHOTO_ROOM =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82'
const PHOTO_ARCH =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82'
const PHOTO_DESK =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82'

const CSS_SNIPPET = `.shell[data-preset="espresso"] {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --surface: #1e1815;
  --accent: #e59c4c;
}`

const QUICK_EMOJIS = ['☕', '✨', '👍', '🔥', '✅', '👀']

export function ChatView() {
  const memberList = Object.values(MEMBERS)
  const onlineMembers = memberList.filter((m) => m.status === 'online')
  const awayMembers = memberList.filter((m) => m.status !== 'online')

  return (
    <Window>
      <div
        class='chat'
        id='chat'
        data-zen='false'
        data-panel='open'
      >
        <aside
          class='channels-pane'
          id='ch-channels-pane'
          aria-label='Channels and direct messages'
        >
          <header class='pane-head'>
            <div class='ph-copy'>
              <h2>Tempo</h2>
              <span class='ph-count'>{onlineMembers.length} online</span>
            </div>
            <button
              type='button'
              class='pane-icon-btn hide-mobile'
              data-action='new-channel'
              aria-label='Create channel'
              title='New channel (N)'
            >
              <svg
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='2'
                stroke-linecap='round'
                stroke-linejoin='round'
                aria-hidden='true'
              >
                <path d='M12 20h9' />
                <path d='M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z' />
              </svg>
            </button>
            <button
              type='button'
              class='close-drawer-btn'
              data-action='close-sidebar'
              aria-label='Close sidebar'
            >
              ×
            </button>
          </header>

          <div class='sidebar-search-wrap'>
            <div class='sidebar-search'>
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
                id='ch-channel-filter'
                type='search'
                placeholder='Filter conversations…'
                aria-label='Filter channels and messages'
              />
            </div>
          </div>

          <div
            class='sidebar-scroll'
            id='ch-sidebar-scroll'
          >
            <span
              class='channel-glider'
              id='ch-channel-glider'
              aria-hidden='true'
            />

            <div class='nav-group'>
              <div class='group-head'>
                <span>Channels</span>
                <button
                  type='button'
                  data-action='new-channel'
                  aria-label='Add channel'
                >
                  +
                </button>
              </div>

              <div
                id='ch-channel-list'
                class='group-items'
              >
                {CHANNELS.map((ch) => (
                  <button
                    key={ch.id}
                    type='button'
                    class='conv-row'
                    data-conv-id={ch.id}
                    data-kind='channel'
                    data-label={ch.name}
                    data-topic={ch.topic}
                    data-unread={ch.unread ? String(ch.unread) : '0'}
                    data-active={ch.active ? 'true' : undefined}
                  >
                    <span
                      class='conv-hash'
                      aria-hidden='true'
                    >
                      #
                    </span>
                    <span class='conv-name'>{ch.name}</span>
                    {ch.unread ? (
                      <span class='unread-badge'>{ch.unread}</span>
                    ) : null}
                    {ch.liveCount ? (
                      <span class='live-chip'>
                        <i aria-hidden='true' />
                        {ch.liveCount}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>

            <div class='nav-group'>
              <div class='group-head'>
                <span>Direct messages</span>
              </div>

              <div
                id='ch-dm-list'
                class='group-items'
              >
                {DIRECT_MESSAGES.map((dm) => {
                  const m = MEMBERS[dm.memberId]
                  return (
                    <button
                      key={dm.id}
                      type='button'
                      class='conv-row dm'
                      data-conv-id={dm.id}
                      data-kind='dm'
                      data-label={m.name}
                      data-topic={`${m.handle} · ${m.role ?? 'Member'}`}
                      data-unread={dm.unread ? String(dm.unread) : '0'}
                    >
                      <div class='av-wrap'>
                        <img
                          src={m.avatar}
                          alt=''
                          class={
                            m.illustrated
                              ? 'avatar xs is-illus'
                              : 'avatar xs'
                          }
                        />
                        <span
                          class={`dot-online xs ${m.status}`}
                          aria-hidden='true'
                        />
                      </div>
                      <div class='dm-meta'>
                        <span class='conv-name'>{m.name}</span>
                        <span
                          class={
                            dm.typing ? 'dm-sub is-typing' : 'dm-sub'
                          }
                        >
                          {dm.preview}
                        </span>
                      </div>
                      {dm.unread ? (
                        <span class='unread-badge'>{dm.unread}</span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
            </div>

            <p
              class='sidebar-empty'
              id='ch-sidebar-empty'
              hidden
            >
              No matching conversations.
            </p>
          </div>
        </aside>

        <section
          class='chat-stage'
          id='ch-stage'
          aria-label='Conversation stream'
        >
          <header class='stage-bar'>
            <div class='sb-left'>
              <button
                type='button'
                class='mobile-menu-btn'
                data-action='open-sidebar'
                aria-label='Open channels'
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
                class='sb-icon zen-desktop'
                id='ch-zen-btn'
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

              <div class='stage-heading'>
                <span
                  class='stage-prefix'
                  id='ch-stage-prefix'
                >
                  #
                </span>
                <h1 id='ch-stage-title'>design-systems</h1>
              </div>

              <span
                class='stage-sep'
                aria-hidden='true'
              />
              <p
                class='stage-topic'
                id='ch-stage-topic'
              >
                Color tokens, spacing rhythm, and surface polarity
              </p>
            </div>

            <div class='sb-right'>
              <div
                class='member-stack'
                title={`${memberList.length} members in channel`}
              >
                <img
                  src={MEMBERS.maya.avatar}
                  alt=''
                />
                <img
                  src={MEMBERS.daniel.avatar}
                  alt=''
                />
                <img
                  src={MEMBERS.hana.avatar}
                  alt=''
                  class='is-illus'
                />
                <span>{memberList.length}</span>
              </div>

              <button
                type='button'
                class='sb-icon'
                id='ch-panel-toggle-btn'
                aria-pressed='true'
                title='Toggle right panel'
                aria-label='Toggle thread panel'
              >
                <svg
                  width='16'
                  height='16'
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
                  <path d='M15 3v18' />
                </svg>
              </button>
            </div>
          </header>

          <div
            class='message-scroll'
            id='ch-message-scroll'
          >
            <div
              class='message-stream'
              id='ch-message-stream'
            >
              <div
                class='channel-intro'
                id='ch-channel-intro'
              >
                <span class='ci-mark'>#</span>
                <div>
                  <strong>Welcome to #design-systems</strong>
                  <p>
                    Color tokens, spacing rhythm, and surface polarity
                    across Tempo.
                  </p>
                </div>
              </div>

              <div class='date-rule'>
                <span>Today · December 20</span>
              </div>

              <article
                class='msg'
                data-msg-id='m-1'
                data-author-id='maya'
              >
                <div class='msg-gutter'>
                  <div class='av-wrap'>
                    <img
                      src={MEMBERS.maya.avatar}
                      alt={MEMBERS.maya.name}
                      class='avatar'
                    />
                    <span
                      class='dot-online sm'
                      aria-hidden='true'
                    />
                  </div>
                </div>
                <div class='msg-body'>
                  <header class='msg-head'>
                    <strong>{MEMBERS.maya.name}</strong>
                    <span class='role-tag'>Design Lead</span>
                    <time>10:14 AM</time>
                  </header>
                  <p class='msg-text'>
                    Locked the refined eight-theme palette this morning.
                    Stripped out the background grain completely and kept
                    surface separation strictly to clean tonal steps —
                    here are the daylight reference frames side by side:
                  </p>
                  <div class='media-grid'>
                    <button
                      type='button'
                      class='media-tile'
                      data-lightbox={PHOTO_ROOM}
                      data-caption='Warm sunlit interior — Espresso & Cream reference'
                    >
                      <img
                        src={PHOTO_ROOM}
                        alt='Warm sunlit living room with timber shadows'
                        loading='lazy'
                      />
                    </button>
                    <button
                      type='button'
                      class='media-tile'
                      data-lightbox={PHOTO_ARCH}
                      data-caption='Architectural neutral — Pure White & Porcelain reference'
                    >
                      <img
                        src={PHOTO_ARCH}
                        alt='Minimalist concrete and glass residence'
                        loading='lazy'
                      />
                    </button>
                  </div>
                  <div class='msg-reactions'>
                    <button
                      type='button'
                      class='rx-pill'
                      aria-pressed='true'
                    >
                      ☕ <span>6</span>
                    </button>
                    <button
                      type='button'
                      class='rx-pill'
                      aria-pressed='false'
                    >
                      ✨ <span>4</span>
                    </button>
                    <button
                      type='button'
                      class='rx-add'
                      data-action='quick-react'
                      aria-label='Add reaction'
                    >
                      +
                    </button>
                  </div>
                  <button
                    type='button'
                    class='thread-pill'
                    data-open-thread='m-1'
                  >
                    <span class='tp-avs'>
                      <img
                        src={MEMBERS.hana.avatar}
                        alt=''
                        class='is-illus'
                      />
                      <img
                        src={MEMBERS.daniel.avatar}
                        alt=''
                      />
                      <img
                        src={MEMBERS.claire.avatar}
                        alt=''
                      />
                    </span>
                    <span
                      class='tp-count'
                      data-thread-count='m-1'
                    >
                      3 replies
                    </span>
                    <span class='tp-last'>Last reply 6m ago</span>
                    <span class='tp-open'>Open thread →</span>
                  </button>
                </div>
                <div
                  class='msg-toolbar'
                  aria-label='Message actions'
                >
                  <button
                    type='button'
                    data-action='quick-react'
                    title='React'
                    aria-label='React'
                  >
                    ☺
                  </button>
                  <button
                    type='button'
                    data-open-thread='m-1'
                    title='Reply in thread'
                    aria-label='Reply in thread'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    data-action='copy-msg'
                    title='Copy text'
                    aria-label='Copy message'
                  >
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect
                        x='9'
                        y='9'
                        width='13'
                        height='13'
                        rx='2.5'
                      />
                      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                    </svg>
                  </button>
                </div>
              </article>

              <article
                class='msg'
                data-msg-id='m-2'
                data-author-id='daniel'
              >
                <div class='msg-gutter'>
                  <div class='av-wrap'>
                    <img
                      src={MEMBERS.daniel.avatar}
                      alt={MEMBERS.daniel.name}
                      class='avatar'
                    />
                    <span
                      class='dot-online sm'
                      aria-hidden='true'
                    />
                  </div>
                </div>
                <div class='msg-body'>
                  <header class='msg-head'>
                    <strong>{MEMBERS.daniel.name}</strong>
                    <span class='role-tag subtle'>Maintainer</span>
                    <time>10:21 AM</time>
                  </header>
                  <p class='msg-text'>
                    Replaced the dynamic hue math with crisp solid HEX
                    tokens across every theme so contrast never drifts
                    when you toggle between OLED Black, Espresso, and Pure
                    White:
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
                      <code data-lang='css'>{CSS_SNIPPET}</code>
                    </pre>
                  </div>
                </div>
                <div
                  class='msg-toolbar'
                  aria-label='Message actions'
                >
                  <button
                    type='button'
                    data-action='quick-react'
                    title='React'
                    aria-label='React'
                  >
                    ☺
                  </button>
                  <button
                    type='button'
                    data-open-thread='m-2'
                    title='Reply in thread'
                    aria-label='Reply in thread'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    data-action='copy-msg'
                    title='Copy text'
                    aria-label='Copy message'
                  >
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect
                        x='9'
                        y='9'
                        width='13'
                        height='13'
                        rx='2.5'
                      />
                      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                    </svg>
                  </button>
                </div>
              </article>

              <article
                class='msg is-grouped'
                data-msg-id='m-2b'
                data-author-id='daniel'
              >
                <div class='msg-gutter'>
                  <time class='group-time'>10:22</time>
                </div>
                <div class='msg-body'>
                  <p class='msg-text'>
                    Also scoped <code>scrollbar-width</code> cleanly for
                    Firefox so Chromium renders the rounded thin pill
                    thumbs without those arrow buttons.
                  </p>
                  <div class='msg-reactions'>
                    <button
                      type='button'
                      class='rx-pill'
                      aria-pressed='true'
                    >
                      ✅ <span>8</span>
                    </button>
                    <button
                      type='button'
                      class='rx-add'
                      data-action='quick-react'
                      aria-label='Add reaction'
                    >
                      +
                    </button>
                  </div>
                </div>
                <div
                  class='msg-toolbar'
                  aria-label='Message actions'
                >
                  <button
                    type='button'
                    data-action='quick-react'
                    title='React'
                    aria-label='React'
                  >
                    ☺
                  </button>
                  <button
                    type='button'
                    data-open-thread='m-2b'
                    title='Reply in thread'
                    aria-label='Reply in thread'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    data-action='copy-msg'
                    title='Copy text'
                    aria-label='Copy message'
                  >
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect
                        x='9'
                        y='9'
                        width='13'
                        height='13'
                        rx='2.5'
                      />
                      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                    </svg>
                  </button>
                </div>
              </article>

              <div class='unread-rule'>
                <span>New</span>
              </div>

              <article
                class='msg'
                data-msg-id='m-3'
                data-author-id='hana'
              >
                <div class='msg-gutter'>
                  <div class='av-wrap'>
                    <img
                      src={MEMBERS.hana.avatar}
                      alt={MEMBERS.hana.name}
                      class='avatar is-illus'
                    />
                    <span
                      class='dot-online sm'
                      aria-hidden='true'
                    />
                  </div>
                </div>
                <div class='msg-body'>
                  <div class='reply-ref'>
                    <img
                      src={MEMBERS.maya.avatar}
                      alt=''
                    />
                    <strong>Maya Lin</strong>
                    <span>
                      Locked the refined eight-theme palette this morning…
                    </span>
                  </div>
                  <header class='msg-head'>
                    <strong>{MEMBERS.hana.name}</strong>
                    <time>10:29 AM</time>
                  </header>
                  <p class='msg-text'>
                    Exported the finalized token bundle below. Matching
                    light code wells on Cream, Porcelain, and Sage made
                    the whole app click together right away.
                  </p>
                  <a
                    href='#file'
                    class='file-card'
                    data-action='copy-file'
                  >
                    <span class='fc-badge'>CSS</span>
                    <div class='fc-copy'>
                      <strong>tempo-themes-v3.css</strong>
                      <span>4.8 KB · 8 presets · Copy summary</span>
                    </div>
                    <span
                      class='fc-icon'
                      aria-hidden='true'
                    >
                      ↓
                    </span>
                  </a>
                  <div class='msg-reactions'>
                    <button
                      type='button'
                      class='rx-pill'
                      aria-pressed='false'
                    >
                      👍 <span>5</span>
                    </button>
                    <button
                      type='button'
                      class='rx-add'
                      data-action='quick-react'
                      aria-label='Add reaction'
                    >
                      +
                    </button>
                  </div>
                </div>
                <div
                  class='msg-toolbar'
                  aria-label='Message actions'
                >
                  <button
                    type='button'
                    data-action='quick-react'
                    title='React'
                    aria-label='React'
                  >
                    ☺
                  </button>
                  <button
                    type='button'
                    data-open-thread='m-3'
                    title='Reply in thread'
                    aria-label='Reply in thread'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    data-action='copy-msg'
                    title='Copy text'
                    aria-label='Copy message'
                  >
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect
                        x='9'
                        y='9'
                        width='13'
                        height='13'
                        rx='2.5'
                      />
                      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                    </svg>
                  </button>
                </div>
              </article>

              <article
                class='msg'
                data-msg-id='m-4'
                data-author-id='tomas'
              >
                <div class='msg-gutter'>
                  <div class='av-wrap'>
                    <img
                      src={MEMBERS.tomas.avatar}
                      alt={MEMBERS.tomas.name}
                      class='avatar is-illus'
                    />
                    <span
                      class='dot-online sm away'
                      aria-hidden='true'
                    />
                  </div>
                </div>
                <div class='msg-body'>
                  <header class='msg-head'>
                    <strong>{MEMBERS.tomas.name}</strong>
                    <time>10:34 AM</time>
                  </header>
                  <p class='msg-text'>
                    Just checked on my matte desk monitor at half
                    brightness — Cream and Espresso both stay super easy
                    on the eyes.
                  </p>
                </div>
                <div
                  class='msg-toolbar'
                  aria-label='Message actions'
                >
                  <button
                    type='button'
                    data-action='quick-react'
                    title='React'
                    aria-label='React'
                  >
                    ☺
                  </button>
                  <button
                    type='button'
                    data-open-thread='m-4'
                    title='Reply in thread'
                    aria-label='Reply in thread'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    data-action='copy-msg'
                    title='Copy text'
                    aria-label='Copy message'
                  >
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect
                        x='9'
                        y='9'
                        width='13'
                        height='13'
                        rx='2.5'
                      />
                      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                    </svg>
                  </button>
                </div>
              </article>
            </div>
          </div>

          <div class='composer-dock'>
            <div
              class='typing-line'
              id='ch-typing-line'
            >
              <span
                class='typing-dots'
                aria-hidden='true'
              >
                <i />
                <i />
                <i />
              </span>
              <span>
                <strong>Claire Moreau</strong> is typing…
              </span>
            </div>

            <div class='composer-box'>
              <textarea
                id='ch-composer-input'
                rows={1}
                placeholder='Message #design-systems…'
                aria-label='Message input'
              />
              <div class='composer-foot'>
                <div class='comp-tools'>
                  <button
                    type='button'
                    class='tool-btn'
                    id='ch-attach-photo-btn'
                    title='Share sample photo'
                    aria-label='Attach photo'
                  >
                    <svg
                      width='15'
                      height='15'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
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
                      <circle
                        cx='9'
                        cy='9'
                        r='2'
                      />
                      <path d='m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    class='tool-btn'
                    id='ch-insert-code-btn'
                    title='Insert inline code'
                    aria-label='Insert code'
                  >
                    <svg
                      width='15'
                      height='15'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='m16 18 6-6-6-6M8 6l-6 6 6 6' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    class='tool-btn'
                    id='ch-insert-emoji-btn'
                    title='Insert emoji'
                    aria-label='Insert emoji'
                  >
                    <svg
                      width='15'
                      height='15'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='1.9'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <circle
                        cx='12'
                        cy='12'
                        r='9.5'
                      />
                      <path d='M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01' />
                    </svg>
                  </button>
                </div>

                <div class='comp-right'>
                  <span class='comp-hint'>Enter to send</span>
                  <button
                    type='button'
                    class='send-btn'
                    id='ch-send-btn'
                    aria-label='Send message'
                  >
                    <span>Send</span>
                    <svg
                      width='13'
                      height='13'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='2.4'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <path d='m5 12 7-7 7 7M12 19V5' />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside
          class='context-pane'
          id='ch-context-pane'
          aria-label='Thread and members'
        >
          <header class='ctx-head'>
            <div
              class='ctx-tabs'
              role='tablist'
            >
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='thread'
                data-active='true'
              >
                Thread
              </button>
              <button
                type='button'
                class='ctx-tab'
                data-ctx-tab='members'
              >
                Members
              </button>
            </div>
            <button
              type='button'
              class='close-ctx-btn'
              id='ch-close-ctx-btn'
              aria-label='Close panel'
            >
              ×
            </button>
          </header>

          <div
            class='ctx-view'
            id='ch-ctx-thread-view'
          >
            <div
              class='ctx-scroll'
              id='ch-thread-scroll'
            >
              <div
                class='thread-root'
                id='ch-thread-root'
              >
                <div class='tr-head'>
                  <img
                    src={MEMBERS.maya.avatar}
                    alt=''
                    class='avatar xs'
                  />
                  <div>
                    <strong>{MEMBERS.maya.name}</strong>
                    <time>10:14 AM</time>
                  </div>
                </div>
                <p>
                  Locked the refined eight-theme palette this morning.
                  Stripped out the background grain completely and kept
                  surface separation strictly to clean tonal steps.
                </p>
              </div>

              <div class='replies-rule'>
                <span id='ch-thread-reply-label'>3 replies</span>
              </div>

              <div
                class='thread-replies'
                id='ch-thread-replies'
              >
                <div class='t-reply'>
                  <img
                    src={MEMBERS.hana.avatar}
                    alt=''
                    class='avatar xs is-illus'
                  />
                  <div>
                    <div class='t-r-head'>
                      <strong>{MEMBERS.hana.name}</strong>
                      <time>10:16 AM</time>
                    </div>
                    <p>
                      Pure White and Cream both feel way crisper without
                      that noise layer.
                    </p>
                  </div>
                </div>
                <div class='t-reply'>
                  <img
                    src={MEMBERS.daniel.avatar}
                    alt=''
                    class='avatar xs'
                  />
                  <div>
                    <div class='t-r-head'>
                      <strong>{MEMBERS.daniel.name}</strong>
                      <time>10:19 AM</time>
                    </div>
                    <p>
                      Confirmed on OLED Black too — true #000 panels stay
                      completely flat and sharp.
                    </p>
                  </div>
                </div>
                <div class='t-reply'>
                  <img
                    src={MEMBERS.claire.avatar}
                    alt=''
                    class='avatar xs'
                  />
                  <div>
                    <div class='t-r-head'>
                      <strong>{MEMBERS.claire.name}</strong>
                      <time>10:28 AM</time>
                    </div>
                    <p>
                      Sharing a quick desk shot before we finalize
                      defaults.
                    </p>
                    <button
                      type='button'
                      class='mini-photo'
                      data-lightbox={PHOTO_DESK}
                      data-caption='Daylight check on Cream theme'
                    >
                      <img
                        src={PHOTO_DESK}
                        alt='Minimal desk laptop setup'
                        loading='lazy'
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class='thread-composer'>
              <textarea
                id='ch-thread-input'
                rows={2}
                placeholder='Reply in thread…'
                aria-label='Reply in thread'
              />
              <div class='tc-foot'>
                <span>Enter to reply</span>
                <button
                  type='button'
                  class='tc-send'
                  id='ch-thread-send-btn'
                >
                  Reply
                </button>
              </div>
            </div>
          </div>

          <div
            class='ctx-view'
            id='ch-ctx-members-view'
            hidden
          >
            <div class='ctx-scroll'>
              <div class='m-group'>
                <span class='m-label'>
                  Online — {onlineMembers.length}
                </span>
                {onlineMembers.map((m) => (
                  <div
                    key={m.id}
                    class='m-row'
                  >
                    <div class='av-wrap'>
                      <img
                        src={m.avatar}
                        alt={m.name}
                        class={
                          m.illustrated
                            ? 'avatar sm is-illus'
                            : 'avatar sm'
                        }
                      />
                      <span
                        class='dot-online sm'
                        aria-hidden='true'
                      />
                    </div>
                    <div class='m-copy'>
                      <strong>{m.name}</strong>
                      <span>{m.role ?? m.handle}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div class='m-group'>
                <span class='m-label'>Away — {awayMembers.length}</span>
                {awayMembers.map((m) => (
                  <div
                    key={m.id}
                    class='m-row'
                  >
                    <div class='av-wrap'>
                      <img
                        src={m.avatar}
                        alt={m.name}
                        class={
                          m.illustrated
                            ? 'avatar sm is-illus'
                            : 'avatar sm'
                        }
                      />
                      <span
                        class='dot-online sm away'
                        aria-hidden='true'
                      />
                    </div>
                    <div class='m-copy'>
                      <strong>{m.name}</strong>
                      <span>{m.role ?? m.handle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div
          class='emoji-popover'
          id='ch-emoji-popover'
          hidden
          role='dialog'
          aria-label='Pick reaction'
        >
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type='button'
              class='em-btn'
              data-emoji={em}
            >
              {em}
            </button>
          ))}
        </div>

        <div
          class='modal-backdrop'
          id='ch-new-channel-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='ch-nc-heading'
        >
          <form
            class='nc-box'
            id='ch-new-channel-form'
          >
            <div class='nc-head'>
              <h3 id='ch-nc-heading'>Create channel</h3>
              <button
                type='button'
                class='nc-close'
                data-action='close-new-channel'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nc-body'>
              <input
                id='ch-nc-name'
                type='text'
                placeholder='channel-name'
                required
              />
              <input
                id='ch-nc-topic'
                type='text'
                placeholder='Short topic (optional)'
              />
            </div>
            <div class='nc-foot'>
              <button
                type='button'
                class='nc-cancel'
                data-action='close-new-channel'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nc-submit'
              >
                Create
              </button>
            </div>
          </form>
        </div>

        <div
          class='lightbox'
          id='ch-lightbox'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Image preview'
        >
          <button
            type='button'
            class='lb-close'
            id='ch-lb-close'
            aria-label='Close preview'
          >
            ×
          </button>
          <figure class='lb-fig'>
            <img
              id='ch-lb-img'
              src=''
              alt=''
            />
            <figcaption id='ch-lb-cap' />
          </figure>
        </div>

        <div
          class='drawer-scrim'
          id='ch-drawer-scrim'
          hidden
        />

        <div
          class='palette-backdrop'
          id='ch-palette'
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
                id='ch-palette-input'
                type='text'
                placeholder='Jump to channel, person, or action…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='pal-list'
              id='ch-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export const route = '/chat'

export default ChatView
