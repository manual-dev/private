import { DEFAULT_TRACKS } from '../tracks.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function TrackPopover() {
  return (
    <div
      class={css.popover}
      id='player-popover'
      role='dialog'
      aria-label='Select track'
      data-morph-ignore=''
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
      >
        {DEFAULT_TRACKS.map((track, idx) => (
          <button
            key={track.url}
            type='button'
            class={css.popItem}
            data-track-idx={String(idx)}
            data-track-url={track.url}
            data-active={idx === 0 ? 'true' : undefined}
          >
            <img
              src={track.cover}
              alt=''
            />
            <div>
              <strong>{track.title}</strong>
              <span>{track.artist}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
