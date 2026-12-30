import { Icon } from '#ui'
import * as browser from './browser.ts'
import * as css from './style.css'

export function Volume({
  showHints = true
}: {
  showHints?: boolean
}) {
  return (
    <div class={css.right}>
      <div class={css.vol}>
        <button
          type='button'
          class={css.controlBtn}
          data-mute='true'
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
        <div
          class={css.range}
          data-variant='vol'
        >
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
  )
}
