import { Icon } from '#ui'
import {
  nextPlayerTrack,
  prevPlayerTrack,
  togglePlayer
} from '../browser.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function Controls() {
  return (
    <div class={css.center}>
      <div class={css.transport}>
        <button
          type='button'
          class={css.iconBtn}
          aria-label='Previous track'
          onclick={prevPlayerTrack}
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
          onclick={togglePlayer}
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
          onclick={nextPlayerTrack}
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
  )
}
