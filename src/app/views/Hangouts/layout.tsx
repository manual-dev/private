import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import {
  CURRENT_USER_ID,
  INITIAL_ROOMS,
  MEMBERS,
  serializeInitialData
} from './data.ts'
import type { HangoutRoom } from './data.ts'
import { Details } from './Details/index.tsx'
import { LoungePane } from './LoungePane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { RoomsPane } from './RoomsPane/index.tsx'
import { getRoomTotal } from './shared.tsx'
import { StageBar } from './StageBar/index.tsx'
import * as css from './style.css'
import { Theater } from './Theater/index.tsx'

export function parseHangoutsVibe(urlString: string): string {
  const sp = new URL(urlString).searchParams
  const raw = sp.get('vibe') ?? 'all'
  const allowed = new Set([
    'all',
    'Live',
    'Music',
    'Cinema',
    'Nature',
    'Saved'
  ])
  return allowed.has(raw) ? raw : 'all'
}

export function filterHangoutsRooms(
  rooms: HangoutRoom[],
  vibe: string
): HangoutRoom[] {
  if (vibe === 'all' || vibe === 'Saved') {
    return rooms
  }
  return rooms.filter((r) => r.vibe === vibe)
}

export function HangoutsLayout({
  activeRoom,
  vibeFilter,
  isRouteRoom
}: {
  activeRoom: HangoutRoom
  vibeFilter: string
  isRouteRoom: boolean
}) {
  const rooms = filterHangoutsRooms(INITIAL_ROOMS, vibeFilter)
  const host = MEMBERS[activeRoom.hostId] ?? MEMBERS.maya
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  const totalViewers = getRoomTotal(activeRoom)
  const pct =
    activeRoom.durationSec > 0
      ? Math.min(1, activeRoom.elapsedSec / activeRoom.durationSec)
      : 0
  const seatAvatars = [
    me,
    ...activeRoom.viewers.map((id) => MEMBERS[id])
  ]
    .filter(
      (m, idx, arr) =>
        Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx
    )
    .slice(0, 4)

  return (
    <Shell>
      <div
        class={css.root}
        id='hangouts'
        data-room-id={activeRoom.id}
        data-route-room={isRouteRoom ? 'true' : 'false'}
        data-vibe-filter={vibeFilter}
        data-layout='side'
        data-lights='on'
        data-admin='false'
        data-compact='false'
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onchange={browser.handleChange}
        onsubmit={browser.handleSubmit}
        onload={browser.setupHangouts}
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

        <Window
          scroll='none'
          sidebar={
            <RoomsPane
              rooms={rooms}
              activeRoomId={activeRoom.id}
              vibeFilter={vibeFilter}
            />
          }
          header={<StageBar initialRoom={activeRoom} />}
          context={
            <LoungePane
              initialRoom={activeRoom}
              totalViewers={totalViewers}
            />
          }
        >
          <div class={css.stageScroll} id='hg-stage-scroll'>
            <div class={css.theaterWrap}>
              <Theater
                initialRoom={activeRoom}
                host={host}
                totalViewers={totalViewers}
                pct={pct}
                seatAvatars={seatAvatars}
              />

              <Details initialRoom={activeRoom} />
            </div>
          </div>
        </Window>

        <Overlays me={me} />
      </div>
    </Shell>
  )
}
