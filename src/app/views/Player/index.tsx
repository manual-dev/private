export interface PlayerProps {
  showHints?: boolean
}

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=200&h=200&q=80'

export function Player({ showHints = true }: PlayerProps) {
  return (
    <>
      <footer
        class='player'
        id='player'
        data-playing='false'
        aria-label='Audio player'
      >
        <button
          type='button'
          class='player-track'
          id='player-track-trigger'
          aria-expanded='false'
          aria-controls='player-popover'
          title='Switch track'
        >
          <span class='player-art'>
            <img
              id='player-cover'
              src={DEFAULT_COVER}
              alt='Track artwork'
            />
            <span
              class='player-eq'
              aria-hidden='true'
            >
              <i />
              <i />
              <i />
            </span>
          </span>

          <span class='player-meta'>
            <strong id='player-title'>Forgive Me</strong>
            <span id='player-artist'>Eva &amp; Manu</span>
          </span>
        </button>

        <div class='player-center'>
          <div class='player-transport'>
            <button
              type='button'
              class='player-icon-btn'
              id='player-prev'
              aria-label='Previous track'
            >
              <svg
                width='15'
                height='15'
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden='true'
              >
                <path d='M6 6h2v12H6zm3.5 6 8.5 6V6z' />
              </svg>
            </button>

            <button
              type='button'
              class='player-play-btn'
              id='player-play'
              aria-label='Play or pause'
            >
              <svg
                class='ic-play'
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden='true'
              >
                <path d='M8 5.14v14l11-7-11-7Z' />
              </svg>
              <svg
                class='ic-pause'
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden='true'
              >
                <rect
                  x='6'
                  y='5'
                  width='4'
                  height='14'
                  rx='1.2'
                />
                <rect
                  x='14'
                  y='5'
                  width='4'
                  height='14'
                  rx='1.2'
                />
              </svg>
            </button>

            <button
              type='button'
              class='player-icon-btn'
              id='player-next'
              aria-label='Next track'
            >
              <svg
                width='15'
                height='15'
                viewBox='0 0 24 24'
                fill='currentColor'
                aria-hidden='true'
              >
                <path d='m6 18 8.5-6L6 6v12zM16 6v12h2V6h-2z' />
              </svg>
            </button>
          </div>

          <div class='player-seek'>
            <span id='player-cur'>0:00</span>
            <div
              class='player-range'
              id='player-seek-wrap'
            >
              <span
                class='player-fill'
                id='player-seek-fill'
                aria-hidden='true'
              />
              <span
                class='player-tip'
                id='player-seek-tip'
                hidden
              >
                0:00
              </span>
              <input
                id='player-seek'
                type='range'
                min='0'
                max='1000'
                value='0'
                aria-label='Seek'
              />
            </div>
            <span id='player-dur'>--:--</span>
          </div>
        </div>

        <div class='player-right'>
          <div class='player-vol'>
            <button
              type='button'
              class='player-icon-btn player-mute'
              id='player-mute'
              aria-pressed='false'
              aria-label='Mute audio'
            >
              <svg
                class='ic-vol'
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
                <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5' />
                <path d='M15.54 8.46a5 5 0 0 1 0 7.07' />
              </svg>
              <svg
                class='ic-mute'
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
                <polygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5' />
                <path d='m22 9-6 6M16 9l6 6' />
              </svg>
            </button>
            <div class='player-range is-vol'>
              <span
                class='player-fill'
                id='player-vol-fill'
                aria-hidden='true'
              />
              <input
                id='player-vol'
                type='range'
                min='0'
                max='100'
                value='80'
                aria-label='Volume'
              />
            </div>
          </div>

          {showHints ? (
            <>
              <span
                class='player-sep'
                aria-hidden='true'
              />
              <div
                class='player-hints'
                aria-hidden='true'
              >
                <span class='player-hint'>
                  <kbd>Space</kbd> Play
                </span>
                <span class='player-hint'>
                  <kbd>M</kbd> Mute
                </span>
                <span class='player-hint'>
                  <kbd>T</kbd> Theme
                </span>
              </div>
            </>
          ) : null}
        </div>
      </footer>

      <div
        class='player-popover'
        id='player-popover'
        role='dialog'
        aria-label='Select track'
        hidden
      >
        <div class='pp-head'>
          <strong>Listening now</strong>
          <span>CC Vocal</span>
        </div>
        <div
          class='pp-list'
          id='player-track-list'
        />
      </div>
    </>
  )
}

export default Player
