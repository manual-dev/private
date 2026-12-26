import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import {
  CURRENT_USER_ID,
  INITIAL_ROOMS,
  MEMBERS,
  serializeInitialData
} from './data.ts'
import { Details } from './Details/index.tsx'
import { LoungePane } from './LoungePane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { RoomsPane } from './RoomsPane/index.tsx'
import { getRoomTotal } from './shared.tsx'
import { StageBar } from './StageBar/index.tsx'
import * as css from './style.css'
import { Theater } from './Theater/index.tsx'

export const route = '/hangouts'

export function HangoutsView() {
  const initialRoom = INITIAL_ROOMS[0]
  const host = MEMBERS[initialRoom.hostId] ?? MEMBERS.maya
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  const totalViewers = getRoomTotal(initialRoom)
  const pct =
    initialRoom.durationSec > 0
      ? Math.min(1, initialRoom.elapsedSec / initialRoom.durationSec)
      : 0
  const seatAvatars = [
    me,
    ...initialRoom.viewers.map((id) => MEMBERS[id])
  ]
    .filter(
      (m, idx, arr) =>
        Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx
    )
    .slice(0, 4)

  return (
    <Shell>
      <Window>
        <div
          class={css.root}
          id='hangouts'
          data-layout='side'
          data-lights='on'
          data-admin='false'
          data-zen='false'
          data-compact='false'
          onclick={browser.handleClick}
          oninput={browser.handleInput}
          onchange={browser.handleChange}
          onsubmit={browser.handleSubmit}
        >
          <div
            id='hangouts-payload'
            hidden
            data-json={serializeInitialData()}
          />

          <div
            class={css.lightsScrim}
            id='hg-lights-scrim'
            aria-hidden='true'
          />

          <RoomsPane />

          <section
            class={css.stagePane}
            id='hg-main-stage'
            aria-label='Screening room stage'
          >
            <StageBar initialRoom={initialRoom} />

            <div class={css.stageScroll} id='hg-stage-scroll'>
              <div class={css.theaterWrap}>
                <Theater
                  initialRoom={initialRoom}
                  host={host}
                  totalViewers={totalViewers}
                  pct={pct}
                  seatAvatars={seatAvatars}
                />

                <Details initialRoom={initialRoom} />
              </div>
            </div>
          </section>

          <LoungePane
            initialRoom={initialRoom}
            totalViewers={totalViewers}
          />

          <Overlays me={me} />
        </div>
      </Window>
    </Shell>
  )
}

export default HangoutsView
