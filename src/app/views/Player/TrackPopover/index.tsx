import * as browser from '../browser.ts'
import * as css from '../style.css'

export function TrackPopover() {
  return (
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
  )
}
