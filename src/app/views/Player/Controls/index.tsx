import { Icon } from '#ui'
import * as browser from '../browser.ts'
import * as parentCss from '../style.css'
import * as controlsBrowser from './browser.ts'
import * as css from './style.css'

export function Controls() {
  return (
    <div class={css.center}>
      <div class={css.transport}>
        <button
          type='button'
          class={parentCss.iconBtn}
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
            class={parentCss.icPlay}
          />
          <Icon
            name='pause'
            weight='fill'
            size={14}
            class={parentCss.icPause}
          />
        </button>

        <button
          type='button'
          class={parentCss.iconBtn}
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
          class={parentCss.range}
          onpointermove={browser.previewSeek}
          onpointerleave={controlsBrowser.hideSeekPreview}
        >
          <span
            class={parentCss.fill}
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
