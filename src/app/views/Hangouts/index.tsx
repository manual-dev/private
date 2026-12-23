import { Window } from '../Window/index.tsx'

const QUICK_REACTIONS = [
  '👏',
  '❤️',
  '😂',
  '✨',
  '🔥',
  '🍿',
  '🥹',
  '🎧'
]

const NINA_AVATAR =
  'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'

export function HangoutsView() {
  return (
    <Window>
      <div
        class='hangouts'
        id='hangouts'
        data-layout='side'
        data-lights='on'
        data-admin='false'
        data-zen='false'
        data-compact='false'
      >
        <div
          class='lights-scrim'
          id='hg-lights-scrim'
          aria-hidden='true'
        />

        <aside
          class='rooms-pane'
          id='hg-rooms-pane'
          aria-label='Hangout rooms'
        >
          <header class='rooms-head'>
            <div class='rh-brand'>
              <span
                class='live-pulse'
                aria-hidden='true'
              />
              <strong>Hangouts</strong>
            </div>
            <span
              class='rh-count'
              id='hg-rooms-count'
            >
              6
            </span>
            <button
              type='button'
              class='close-rooms-btn'
              id='hg-close-rooms-btn'
              aria-label='Close rooms drawer'
            >
              ×
            </button>
          </header>

          <div class='rooms-search-wrap'>
            <div class='rooms-search'>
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
                id='hg-room-search'
                type='search'
                placeholder='Find a watch party…'
                aria-label='Filter hangout rooms'
              />
            </div>

            <div
              class='vibe-filter'
              id='hg-vibe-filter'
              role='group'
              aria-label='Filter by vibe'
            >
              <button
                type='button'
                class='vf-chip'
                data-vibe-filter='all'
                data-active='true'
              >
                All
              </button>
              <button
                type='button'
                class='vf-chip'
                data-vibe-filter='Live'
              >
                Live
              </button>
              <button
                type='button'
                class='vf-chip'
                data-vibe-filter='Music'
              >
                Music
              </button>
              <button
                type='button'
                class='vf-chip'
                data-vibe-filter='Nature'
              >
                Nature
              </button>
              <button
                type='button'
                class='vf-chip'
                data-vibe-filter='Talk'
              >
                Talk
              </button>
            </div>
          </div>

          <div
            class='rooms-scroll'
            id='hg-rooms-list'
          />

          <footer class='rooms-foot'>
            <button
              type='button'
              class='rf-btn primary'
              data-action='create-room'
            >
              <svg
                width='13'
                height='13'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='2.2'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <path d='M12 5v14M5 12h14' />
              </svg>
              <span>New room</span>
            </button>
            <button
              type='button'
              class='rf-btn'
              id='hg-admin-mode-btn'
              aria-pressed='false'
              title='Toggle host/admin controls demo'
            >
              <span>Admin</span>
            </button>
          </footer>
        </aside>

        <section
          class='main-stage'
          id='hg-main-stage'
          aria-label='Watch party stage'
        >
          <header class='stage-bar'>
            <div class='sb-left'>
              <button
                type='button'
                class='sb-icon mobile-rooms-btn'
                data-action='open-rooms'
                aria-label='Open hangout rooms'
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
                  <path d='M3 6h18M3 12h12M3 18h18' />
                </svg>
              </button>

              <div class='active-room-head'>
                <span
                  class='arh-badge'
                  id='hg-stage-status-badge'
                  data-kind='live'
                >
                  <i
                    class='live-dot'
                    aria-hidden='true'
                  />
                  <span id='hg-stage-status-text'>WATCH PARTY</span>
                </span>
                <h1
                  class='arh-title'
                  id='hg-stage-room-title'
                >
                  Late-Night Lo-Fi Study Theater
                </h1>
              </div>
            </div>

            <div class='sb-right'>
              <div
                class='layout-tabs'
                id='hg-layout-tabs'
                role='tablist'
                aria-label='Theater layout'
              >
                <span
                  class='tab-glider'
                  id='hg-layout-glider'
                  aria-hidden='true'
                />
                <button
                  type='button'
                  class='lt-btn'
                  data-set-layout='side'
                  data-active='true'
                >
                  Side
                </button>
                <button
                  type='button'
                  class='lt-btn'
                  data-set-layout='below'
                >
                  Below
                </button>
                <button
                  type='button'
                  class='lt-btn'
                  data-set-layout='cinema'
                >
                  Cinema
                </button>
              </div>

              <button
                type='button'
                class='admin-cta'
                id='hg-open-yt-modal-btn'
                title='Change YouTube live or video link'
              >
                <svg
                  width='13'
                  height='13'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='2'
                  stroke-linecap='round'
                  stroke-linejoin='round'
                  aria-hidden='true'
                >
                  <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
                  <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
                </svg>
                <span>Set YouTube</span>
              </button>

              <button
                type='button'
                class='sb-icon'
                id='hg-lights-btn'
                aria-pressed='false'
                title='Dim lights (L)'
                aria-label='Dim theater lights'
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
                  <path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' />
                </svg>
              </button>

              <button
                type='button'
                class='sb-icon prefs-trigger'
                id='hg-prefs-trigger'
                aria-expanded='false'
                aria-controls='hg-prefs-popover'
                title='Hangout preferences & privacy'
                aria-label='Preferences and privacy'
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
                  <path d='M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6' />
                </svg>
                <span
                  class='me-vis-dot'
                  id='hg-me-vis-dot'
                  aria-hidden='true'
                />
              </button>

              <button
                type='button'
                class='sb-icon zen-desktop'
                id='hg-zen-btn'
                aria-pressed='false'
                title='Expand stage (F)'
                aria-label='Toggle full stage'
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

              <button
                type='button'
                class='sb-icon mobile-chat-btn'
                data-action='open-chat'
                aria-label='Open hangout chat'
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
                  <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                </svg>
              </button>
            </div>
          </header>

          <div
            class='stage-scroll'
            id='hg-stage-scroll'
          >
            <div class='theater-wrap'>
              <section
                class='theater-frame'
                id='hg-theater-frame'
                aria-label='Video watch party theater'
              >
                <div
                  class='theater-glow'
                  id='hg-theater-glow'
                  aria-hidden='true'
                />

                <div
                  class='screen-box'
                  id='hg-screen-box'
                >
                  <div
                    class='screen-curtain'
                    id='hg-screen-curtain'
                  >
                    <img
                      id='hg-curtain-img'
                      src=''
                      alt=''
                      class='curtain-bg'
                    />
                    <div
                      class='curtain-scrim'
                      aria-hidden='true'
                    />
                    <div class='curtain-center'>
                      <span
                        class='curtain-kicker'
                        id='hg-curtain-kicker'
                      >
                        PRIVACY-ENHANCED EMBED
                      </span>
                      <h2 id='hg-curtain-title'>Ready to tune in</h2>
                      <p id='hg-curtain-sub'>
                        Loads straight from youtube-nocookie.com — zero
                        tracking cookies before you click play.
                      </p>
                      <div class='curtain-btns'>
                        <button
                          type='button'
                          class='play-theater-btn'
                          id='hg-tune-in-btn'
                        >
                          <svg
                            width='16'
                            height='16'
                            viewBox='0 0 24 24'
                            fill='currentColor'
                            aria-hidden='true'
                          >
                            <path d='M8 5.14v14l11-7-11-7Z' />
                          </svg>
                          <span>Tune in now</span>
                        </button>
                        <a
                          class='ghost-theater-link'
                          id='hg-open-yt-external'
                          href='#'
                          target='_blank'
                          rel='noopener noreferrer'
                        >
                          Open on YouTube ↗
                        </a>
                      </div>
                    </div>
                  </div>

                  <div
                    class='intermission-slate'
                    id='hg-intermission-slate'
                    hidden
                  >
                    <span
                      class='im-dot'
                      aria-hidden='true'
                    />
                    <strong>Intermission</strong>
                    <p id='hg-intermission-note'>
                      Grab tea or popcorn — next video starts in a
                      moment.
                    </p>
                    <button
                      type='button'
                      class='mini-pill-btn admin-only'
                      id='hg-end-intermission-btn'
                    >
                      Resume stream
                    </button>
                  </div>

                  <div
                    class='embed-host'
                    id='hg-embed-host'
                    hidden
                  />

                  <div
                    class='reaction-burst-layer'
                    id='hg-reaction-burst-layer'
                    aria-hidden='true'
                  />
                </div>
              </section>

              <section
                class='theater-deck'
                aria-label='Room controls and reactions'
              >
                <div class='td-left'>
                  <button
                    type='button'
                    class='host-pill'
                    id='hg-stage-host-btn'
                  >
                    <img
                      id='hg-stage-host-avatar'
                      src=''
                      alt=''
                      class='avatar xs'
                    />
                    <span id='hg-stage-host-name'>Host</span>
                  </button>

                  <button
                    type='button'
                    class='viewer-pill'
                    id='hg-stage-viewers-btn'
                    title='View people in room'
                  >
                    <i
                      class='v-dot'
                      aria-hidden='true'
                    />
                    <span id='hg-stage-viewer-count'>18 here</span>
                  </button>

                  <span
                    class='yt-source-chip'
                    id='hg-stage-yt-chip'
                  >
                    youtube-nocookie
                  </span>
                </div>

                <div
                  class='td-center'
                  role='group'
                  aria-label='Send live reaction'
                >
                  {QUICK_REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type='button'
                      class='rx-btn'
                      data-send-reaction={emoji}
                      aria-label={`React ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <div class='td-right'>
                  <button
                    type='button'
                    class='deck-icon-btn'
                    id='hg-toggle-bursts-btn'
                    aria-pressed='true'
                    title='Toggle floating emojis'
                    aria-label='Toggle floating emoji reactions'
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
                      <circle
                        cx='12'
                        cy='12'
                        r='9'
                      />
                      <path d='M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01' />
                    </svg>
                  </button>

                  <button
                    type='button'
                    class='deck-icon-btn'
                    id='hg-save-room-btn'
                    aria-pressed='false'
                    title='Bookmark room'
                    aria-label='Bookmark room'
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
                      <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                    </svg>
                  </button>

                  <button
                    type='button'
                    class='deck-icon-btn'
                    id='hg-copy-invite-btn'
                    title='Copy room invite link'
                    aria-label='Copy invite link'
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
                      <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
                      <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
                    </svg>
                  </button>

                  <button
                    type='button'
                    class='deck-pill-btn'
                    id='hg-reload-embed-btn'
                    hidden
                    title='Reload or close embed'
                  >
                    Close player
                  </button>
                </div>
              </section>

              <div
                class='admin-strip'
                id='hg-admin-strip'
              >
                <div class='as-left'>
                  <span class='as-tag'>ADMIN CONTROLS</span>
                  <button
                    type='button'
                    class='as-btn primary'
                    data-action='open-yt-modal'
                  >
                    Change YouTube link
                  </button>
                  <button
                    type='button'
                    class='as-btn'
                    id='hg-admin-intermission-btn'
                    aria-pressed='false'
                  >
                    Intermission slate
                  </button>
                  <button
                    type='button'
                    class='as-btn'
                    id='hg-admin-emoji-only-btn'
                    aria-pressed='false'
                  >
                    Emoji-only chat
                  </button>
                  <button
                    type='button'
                    class='as-btn'
                    id='hg-admin-poll-btn'
                  >
                    New poll
                  </button>
                </div>
                <div class='as-right'>
                  <label class='as-slow-lbl'>
                    <span>Slow mode</span>
                    <select
                      id='hg-admin-slow-select'
                      aria-label='Chat slow mode'
                    >
                      <option value='0'>Off</option>
                      <option value='10'>10s</option>
                      <option value='30'>30s</option>
                    </select>
                  </label>
                  <button
                    type='button'
                    class='as-btn danger'
                    id='hg-admin-clear-chat-btn'
                  >
                    Clear chat
                  </button>
                </div>
              </div>

              <section
                class='below-details'
                aria-label='Watch party details'
              >
                <div
                  class='bd-tabs'
                  role='tablist'
                >
                  <button
                    type='button'
                    class='bd-tab'
                    data-stage-tab='about'
                    data-active='true'
                  >
                    About &amp; Pins
                  </button>
                  <button
                    type='button'
                    class='bd-tab'
                    data-stage-tab='queue'
                  >
                    Up Next{' '}
                    <span
                      class='tab-badge'
                      id='hg-queue-count-badge'
                    >
                      3
                    </span>
                  </button>
                  <button
                    type='button'
                    class='bd-tab'
                    data-stage-tab='polls'
                  >
                    Polls
                  </button>
                  <button
                    type='button'
                    class='bd-tab'
                    data-stage-tab='notes'
                  >
                    My Notes
                  </button>
                </div>

                <div
                  class='bd-panel'
                  id='hg-stage-panel-about'
                />

                <div
                  class='bd-panel'
                  id='hg-stage-panel-queue'
                  hidden
                >
                  <form
                    class='queue-add-form'
                    id='hg-queue-add-form'
                  >
                    <input
                      id='hg-queue-url-input'
                      type='text'
                      placeholder='Suggest a YouTube link for Up Next…'
                      aria-label='Suggest YouTube URL'
                      required
                    />
                    <input
                      id='hg-queue-title-input'
                      type='text'
                      placeholder='Short title (optional)'
                      aria-label='Video title'
                    />
                    <button
                      type='submit'
                      class='primary-pill'
                    >
                      Suggest
                    </button>
                  </form>
                  <div
                    class='queue-list'
                    id='hg-queue-list'
                  />
                </div>

                <div
                  class='bd-panel'
                  id='hg-stage-panel-polls'
                  hidden
                >
                  <div
                    class='polls-stack'
                    id='hg-stage-polls-list'
                  />
                </div>

                <div
                  class='bd-panel'
                  id='hg-stage-panel-notes'
                  hidden
                >
                  <p class='notes-hint'>
                    Private watch-party notes stay strictly in your
                    browser.
                  </p>
                  <form
                    class='stage-note-form'
                    id='hg-stage-note-form'
                  >
                    <input
                      id='hg-stage-note-input'
                      type='text'
                      placeholder='Jot a quick moment or quote from this watch party…'
                      aria-label='Watch party note'
                    />
                    <button
                      type='submit'
                      class='primary-pill'
                    >
                      Save note
                    </button>
                  </form>
                  <div
                    class='stage-notes-list'
                    id='hg-stage-notes-list'
                  />
                </div>
              </section>
            </div>
          </div>
        </section>

        <aside
          class='chat-pane'
          id='hg-chat-pane'
          aria-label='Hangout chat and room members'
        >
          <header class='chat-head'>
            <div
              class='chat-tabs'
              role='tablist'
            >
              <button
                type='button'
                class='chat-tab'
                data-chat-tab='chat'
                data-active='true'
              >
                Chat
              </button>
              <button
                type='button'
                class='chat-tab'
                data-chat-tab='people'
              >
                People{' '}
                <span
                  class='tab-badge'
                  id='hg-people-count-badge'
                >
                  18
                </span>
              </button>
              <button
                type='button'
                class='chat-tab'
                data-chat-tab='queue'
              >
                Queue
              </button>
            </div>
            <button
              type='button'
              class='close-chat-btn'
              id='hg-close-chat-btn'
              aria-label='Close chat drawer'
            >
              ×
            </button>
          </header>

          <div
            class='chat-view'
            id='hg-chat-panel-chat'
          >
            <div
              class='pinned-bar'
              id='hg-pinned-msg-bar'
              hidden
            />
            <div
              class='mini-poll-slot'
              id='hg-mini-poll-slot'
            />

            <div
              class='chat-messages'
              id='hg-chat-messages'
              role='log'
              aria-live='polite'
            />

            <div
              class='chat-notice'
              id='hg-chat-mode-notice'
              hidden
            />

            <div
              class='reply-preview'
              id='hg-reply-preview'
              hidden
            >
              <span id='hg-reply-preview-text' />
              <button
                type='button'
                id='hg-cancel-reply-btn'
                aria-label='Cancel reply'
              >
                ×
              </button>
            </div>

            <form
              class='chat-composer'
              id='hg-chat-form'
            >
              <div class='composer-tools'>
                <button
                  type='button'
                  class='ct-icon'
                  id='hg-emoji-picker-btn'
                  aria-expanded='false'
                  aria-controls='hg-emoji-popover'
                  title='Insert emoji'
                  aria-label='Emoji picker'
                >
                  <svg
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.85'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <circle
                      cx='12'
                      cy='12'
                      r='9'
                    />
                    <path d='M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01' />
                  </svg>
                </button>

                <button
                  type='button'
                  class='ct-icon'
                  id='hg-spoiler-toggle-btn'
                  aria-pressed='false'
                  title='Mark message as spoiler'
                  aria-label='Toggle spoiler blur'
                >
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.85'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z' />
                    <path d='m2 2 20 20' />
                  </svg>
                </button>

                <input
                  id='hg-chat-input'
                  type='text'
                  placeholder='Say something nice…'
                  aria-label='Hangout chat message'
                  autocomplete='off'
                />

                <button
                  type='submit'
                  class='send-btn'
                  id='hg-chat-send-btn'
                  aria-label='Send message'
                >
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='2'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='m22 2-7 20-4-9-9-4Z' />
                    <path d='M22 2 11 13' />
                  </svg>
                </button>
              </div>

              <div class='composer-sub'>
                <span id='hg-slow-cooldown-label'>
                  Enter to send · respectful chat
                </span>
                <span
                  id='hg-spoiler-active-hint'
                  hidden
                >
                  Spoiler blur ON
                </span>
              </div>
            </form>
          </div>

          <div
            class='chat-view'
            id='hg-chat-panel-people'
            hidden
          >
            <div class='people-scroll'>
              <div class='people-opt-card'>
                <label class='pref-row'>
                  <span>Show my card in this room</span>
                  <input
                    type='checkbox'
                    id='hg-room-vis-toggle'
                    checked
                  />
                </label>
                <span class='poc-sub'>
                  No follower counts or activity trails — compact cards
                  only.
                </span>
              </div>
              <div
                class='people-list'
                id='hg-people-list'
              />
            </div>
          </div>

          <div
            class='chat-view'
            id='hg-chat-panel-queue'
            hidden
          >
            <div
              class='people-scroll'
              id='hg-side-queue-list'
            />
          </div>
        </aside>

        <div
          class='emoji-popover'
          id='hg-emoji-popover'
          hidden
          role='dialog'
          aria-label='Emoji picker'
        >
          <div
            class='ep-cats'
            id='hg-emoji-cats'
          />
          <div
            class='ep-grid'
            id='hg-emoji-grid'
          />
        </div>

        <div
          class='member-card-pop'
          id='hg-member-card-pop'
          hidden
          role='dialog'
          aria-label='Member card'
        />

        <div
          class='prefs-popover'
          id='hg-prefs-popover'
          hidden
          role='dialog'
          aria-label='Hangout preferences and privacy'
        >
          <div class='tp-head'>
            <strong>Your preferences</strong>
            <span class='tp-sub'>Opt-out</span>
          </div>
          <div class='priv-me'>
            <img
              src={NINA_AVATAR}
              alt=''
              class='avatar md'
            />
            <div>
              <strong>Nina Alvarez</strong>
              <span>@nalvarez · Editor</span>
            </div>
          </div>
          <label class='pref-row'>
            <span>Show my card in rooms</span>
            <input
              type='checkbox'
              id='hg-pref-show-card'
              checked
            />
          </label>
          <label class='pref-row'>
            <span>Floating emoji bursts</span>
            <input
              type='checkbox'
              id='hg-pref-bursts'
              checked
            />
          </label>
          <label class='pref-row'>
            <span>Compact chat spacing</span>
            <input
              type='checkbox'
              id='hg-pref-compact-chat'
            />
          </label>
          <label class='pref-row'>
            <span>Auto-blur spoiler messages</span>
            <input
              type='checkbox'
              id='hg-pref-spoilers'
              checked
            />
          </label>
        </div>

        <div
          class='modal-backdrop'
          id='hg-yt-link-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-ytm-heading'
        >
          <form
            class='nd-box'
            id='hg-yt-link-form'
          >
            <div class='nd-head'>
              <h3 id='hg-ytm-heading'>Set YouTube watch-party link</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-yt-modal'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <label class='field-lbl'>
                <span>YouTube live stream or video URL</span>
                <input
                  id='hg-yt-url-input'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=... or youtu.be/...'
                  required
                />
              </label>
              <div
                class='yt-parse-preview'
                id='hg-yt-parse-preview'
              >
                Paste any YouTube watch, live, embed, or share link.
              </div>
              <div class='yt-presets-wrap'>
                <span class='field-sub-lbl'>Quick curated streams</span>
                <div
                  class='yt-presets'
                  id='hg-yt-presets'
                />
              </div>
              <label class='field-lbl'>
                <span>Host note / intermission message</span>
                <input
                  id='hg-yt-note-input'
                  type='text'
                  placeholder='Welcome in! Grab a drink and drop a 👋'
                />
              </label>
              <label class='pref-row'>
                <span>Use privacy-enhanced youtube-nocookie.com</span>
                <input
                  type='checkbox'
                  id='hg-yt-nocookie-chk'
                  checked
                />
              </label>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-yt-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nd-submit'
              >
                Update theater
              </button>
            </div>
          </form>
        </div>

        <div
          class='modal-backdrop'
          id='hg-create-room-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-crm-heading'
        >
          <form
            class='nd-box'
            id='hg-create-room-form'
          >
            <div class='nd-head'>
              <h3 id='hg-crm-heading'>Create hangout room</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-create-room'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <label class='field-lbl'>
                <span>Room name</span>
                <input
                  id='hg-cr-name'
                  type='text'
                  placeholder='e.g. Friday Indie Film Screening'
                  required
                />
              </label>
              <div class='nd-grid-2'>
                <label class='field-lbl'>
                  <span>Vibe</span>
                  <select id='hg-cr-vibe'>
                    <option value='Live'>Live</option>
                    <option value='Music'>Music</option>
                    <option value='Nature'>Nature</option>
                    <option value='Talk'>Talk</option>
                  </select>
                </label>
                <label class='field-lbl'>
                  <span>Slow mode</span>
                  <select id='hg-cr-slow'>
                    <option value='0'>Off</option>
                    <option value='10'>10s cooldown</option>
                    <option value='30'>30s cooldown</option>
                  </select>
                </label>
              </div>
              <label class='field-lbl'>
                <span>YouTube URL</span>
                <input
                  id='hg-cr-yt-url'
                  type='text'
                  placeholder='https://www.youtube.com/watch?v=...'
                  required
                />
              </label>
              <label class='field-lbl'>
                <span>Room description</span>
                <textarea
                  id='hg-cr-desc'
                  rows={2}
                  placeholder='What are we watching together?'
                />
              </label>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-create-room'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nd-submit'
              >
                Open room
              </button>
            </div>
          </form>
        </div>

        <div
          class='modal-backdrop'
          id='hg-poll-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='hg-pm-heading'
        >
          <form
            class='nd-box small'
            id='hg-poll-form'
          >
            <div class='nd-head'>
              <h3 id='hg-pm-heading'>Create watch-party poll</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-poll-modal'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <label class='field-lbl'>
                <span>Question</span>
                <input
                  id='hg-poll-q'
                  type='text'
                  placeholder='What should we queue next?'
                  required
                />
              </label>
              <label class='field-lbl'>
                <span>Options (one per line, 2–4 lines)</span>
                <textarea
                  id='hg-poll-opts'
                  rows={4}
                  placeholder={
                    'Rainy Tokyo walk\nSynthwave studio live\nSpace station feed'
                  }
                  required
                />
              </label>
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-poll-modal'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='nd-submit'
              >
                Post poll
              </button>
            </div>
          </form>
        </div>

        <div
          class='drawer-scrim'
          id='hg-scrim'
          hidden
        />

        <div
          class='palette-backdrop'
          id='hg-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Quick jump and commands'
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
                id='hg-palette-input'
                type='text'
                placeholder='Jump to room, layout, admin tool, or theme…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='pal-list'
              id='hg-palette-list'
            />
          </div>
        </div>
      </div>
    </Window>
  )
}

export const route = '/hangouts'

export default HangoutsView
