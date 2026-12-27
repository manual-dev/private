import * as browser from './browser.ts'
import { Controls } from './Controls/index.tsx'
import * as css from './style.css'
import { TrackPopover } from './TrackPopover/index.tsx'
import { Volume } from './Volume/index.tsx'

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
        onload={browser.setupPlayer}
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

        <Controls />
        <Volume showHints={showHints} />
      </footer>

      <TrackPopover />
    </>
  )
}

export default Player
