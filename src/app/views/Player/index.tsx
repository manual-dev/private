import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface PlayerProps {
  showHints?: boolean
}

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=200&h=200&q=80'

export function Player({ showHints = true }: PlayerProps) {
  return (
    <>
      <footer
        class={css.root}
        id='player'
        data-playing='false'
        aria-label='Audio player'
      >
        <button
          type='button'
          class={css.track}
          id='player-track-trigger'
          aria-expanded='false'
          aria-controls='player-popover'
          title='Switch track'
          onclick={browser.toggleTrackPopover}
        >
          <span class={css.art}>
            <img
              id='player-cover'
              src={DEFAULT_COVER}
              alt='Track artwork'
            />
            <span
              class={css.eq}
              aria-hidden='true'
            >
              <i />
              <i />
              <i />
            </span>
          </span>

          <span class={css.meta}>
            <strong id='player-title'>Forgive Me</strong>
            <span id='player-artist'>Eva &amp; Manu</span>
          </span>
        </button>

        <div class={css.center}>
          <div class={css.transport}>
            <button
              type='button'
              class={css.iconBtn}
              aria-label='Previous track'
              onclick={browser.prevTrack}
            >
              <Icon
                name='skip-back'
                weight='fill'
                size={15}
              />
            </button>

            <button
              type='button'
              class={css.playBtn}
              aria-label='Play or pause'
              onclick={browser.togglePlay}
            >
              <Icon
                name='play'
                weight='fill'
                size={14}
                class={css.icPlay}
              />
              <Icon
                name='pause'
                weight='fill'
                size={14}
                class={css.icPause}
              />
            </button>

            <button
              type='button'
              class={css.iconBtn}
              aria-label='Next track'
              onclick={browser.nextTrack}
            >
              <Icon
                name='skip-forward'
                weight='fill'
                size={15}
              />
            </button>
          </div>

          <div class={css.seek}>
            <span id='player-cur'>0:00</span>
            <div
              class={css.range}
              onpointermove={browser.previewSeek}
              onpointerleave={browser.hideSeekPreview}
            >
              <span
                class={css.fill}
                id='player-seek-fill'
                aria-hidden='true'
              />
              <span
                class={css.tip}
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
                oninput={browser.scrubSeek}
                onchange={browser.commitSeek}
              />
            </div>
            <span id='player-dur'>--:--</span>
          </div>
        </div>

        <div class={css.right}>
          <div class={css.vol}>
            <button
              type='button'
              class={`${css.iconBtn} ${css.mute}`}
              id='player-mute'
              aria-pressed='false'
              aria-label='Mute audio'
              onclick={browser.toggleMute}
            >
              <Icon
                name='speaker-high'
                size={15}
                class={css.icVol}
              />
              <Icon
                name='speaker-x'
                size={15}
                class={css.icMute}
              />
            </button>
            <div class={`${css.range} ${css.isVol}`}>
              <span
                class={css.fill}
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
                oninput={browser.setVolume}
              />
            </div>
          </div>

          {showHints ? (
            <>
              <span
                class={css.sep}
                aria-hidden='true'
              />
              <div
                class={css.hints}
                aria-hidden='true'
              >
                <span class={css.hint}>
                  <kbd>Space</kbd> Play
                </span>
                <span class={css.hint}>
                  <kbd>M</kbd> Mute
                </span>
                <span class={css.hint}>
                  <kbd>T</kbd> Theme
                </span>
              </div>
            </>
          ) : null}
        </div>
      </footer>

      <div
        class={css.popover}
        id='player-popover'
        role='dialog'
        aria-label='Select track'
        hidden
      >
        <div class={css.popHead}>
          <strong>Listening now</strong>
          <span>CC Vocal</span>
        </div>
        <div
          class={css.popList}
          id='player-track-list'
          onclick={browser.pickTrack}
        />
      </div>
    </>
  )
}

export default Player
