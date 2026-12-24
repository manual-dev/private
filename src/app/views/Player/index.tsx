import { Icon } from '#ui'
import {
  onMuteClick,
  onNextClick,
  onPlayClick,
  onPrevClick,
  onSeekChange,
  onSeekInput,
  onSeekLeave,
  onSeekMove,
  onTrackListClick,
  onTrackTriggerClick,
  onVolumeInput
} from './browser.ts'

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
          onclick={onTrackTriggerClick}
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
              aria-label='Previous track'
              onclick={onPrevClick}
            >
              <Icon
                name='skip-back'
                weight='fill'
                size={15}
              />
            </button>

            <button
              type='button'
              class='player-play-btn'
              aria-label='Play or pause'
              onclick={onPlayClick}
            >
              <Icon
                name='play'
                weight='fill'
                size={14}
                class='ic-play'
              />
              <Icon
                name='pause'
                weight='fill'
                size={14}
                class='ic-pause'
              />
            </button>

            <button
              type='button'
              class='player-icon-btn'
              aria-label='Next track'
              onclick={onNextClick}
            >
              <Icon
                name='skip-forward'
                weight='fill'
                size={15}
              />
            </button>
          </div>

          <div class='player-seek'>
            <span id='player-cur'>0:00</span>
            <div
              class='player-range'
              onpointermove={onSeekMove}
              onpointerleave={onSeekLeave}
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
                oninput={onSeekInput}
                onchange={onSeekChange}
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
              onclick={onMuteClick}
            >
              <Icon
                name='speaker-high'
                size={15}
                class='ic-vol'
              />
              <Icon
                name='speaker-x'
                size={15}
                class='ic-mute'
              />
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
                oninput={onVolumeInput}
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
          onclick={onTrackListClick}
        />
      </div>
    </>
  )
}

export default Player
