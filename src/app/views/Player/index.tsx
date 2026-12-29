import * as browser from './browser.ts'
import { Controls } from './Controls/index.tsx'
import * as css from './style.css'
import { toggleTrackPopover } from './TrackPopover/browser.ts'
import { TrackPopover } from './TrackPopover/index.tsx'
import { DEFAULT_TRACKS } from './tracks.ts'
import { Volume } from './Volume/index.tsx'

export interface PlayerProps {
  showHints?: boolean
}

export function Player({ showHints = true }: PlayerProps) {
  const initialTrack = DEFAULT_TRACKS[0]

  return (
    <>
      <footer
        class={css.root}
        id='player'
        data-playing='false'
        data-morph-ignore=''
        aria-label='Audio player'
        onload={browser.setupPlayer}
      >
        <audio
          id='player-audio'
          preload='none'
          data-track-idx='0'
          hidden
        />

        <button
          type='button'
          class={css.track}
          id='player-track-trigger'
          aria-expanded='false'
          aria-controls='player-popover'
          title='Switch track'
          onclick={toggleTrackPopover}
        >
          <span class={css.art}>
            <img
              id='player-cover'
              src={initialTrack.cover}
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
            <strong id='player-title'>{initialTrack.title}</strong>
            <span id='player-artist'>{initialTrack.artist}</span>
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
