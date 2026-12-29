import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { CURRENT_USER_ID } from './constants.ts'
import { Details } from './Details/index.tsx'
import { LoungePane } from './LoungePane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import {
  getHangoutsMembersMap,
  listHangoutRooms,
  listSavedRoomIds
} from './api.ts'
import { RoomsPane } from './RoomsPane/index.tsx'
import { getRoomTotal } from './shared.tsx'
import { StageBar } from './StageBar/index.tsx'
import * as css from './style.css'
import { Theater } from './Theater/index.tsx'

import type { HangoutsQueryState } from './href.ts'
import type { HangoutRoom } from './types.ts'

export function filterHangoutsRooms(
  rooms: HangoutRoom[],
  vibe: string,
  savedIds: string[] = [],
  q = ''
): HangoutRoom[] {
  const needle = q.trim().toLowerCase()
  return rooms.filter((r) => {
    if (vibe === 'Saved' && !savedIds.includes(r.id)) {
      return false
    }
    if (vibe !== 'all' && vibe !== 'Saved' && r.vibe !== vibe) {
      return false
    }
    if (needle) {
      const hay = `${r.name} ${r.nowPlaying} ${r.vibe} ${r.topics.join(' ')}`.toLowerCase()
      if (!hay.includes(needle)) {
        return false
      }
    }
    return true
  })
}

export async function HangoutsLayout({
  activeRoom,
  query,
  isRouteRoom
}: {
  activeRoom: HangoutRoom
  query: HangoutsQueryState
  isRouteRoom: boolean
}) {
  const [allRooms, members, savedIds] = await Promise.all([
    listHangoutRooms(),
    getHangoutsMembersMap(),
    listSavedRoomIds()
  ])
  const rooms = filterHangoutsRooms(allRooms, query.vibe, savedIds, query.q)
  const host = members[activeRoom.hostId] ?? Object.values(members)[0]!
  const me = members[CURRENT_USER_ID] ?? Object.values(members)[0]!
  const totalViewers = getRoomTotal(activeRoom)
  const pct =
    activeRoom.durationSec > 0
      ? Math.min(1, activeRoom.elapsedSec / activeRoom.durationSec)
      : 0
  const seatAvatars = [
    me,
    ...activeRoom.viewers.map((id) => members[id])
  ]
    .filter(
      (m, idx, arr): m is NonNullable<typeof m> =>
        Boolean(m) && arr.findIndex((x) => x?.id === m?.id) === idx
    )
    .slice(0, 4)

  const asideLayout = query.layout === 'below' ? 'below' : 'side'
  const asideCollapsed = query.layout === 'cinema'

  return (
    <Shell>
      <div
        class={css.root}
        id='hangouts'
        data-room-id={activeRoom.id}
        data-route-room={isRouteRoom ? 'true' : 'false'}
        data-vibe-filter={query.vibe}
        data-layout={query.layout}
        data-stage-tab={query.tab}
        data-chat-tab={query.panel}
        data-lights={query.lights}
        data-admin={String(query.admin)}
        data-compact={String(query.compact)}
        onload={browser.setupHangouts}
      >
        <div
          class={css.lightsScrim}
          id='hg-lights-scrim'
          aria-hidden='true'
        />

        <Window
          scroll='none'
          asideLayout={asideLayout}
          asideCollapsed={asideCollapsed}
          sidebar={
            <RoomsPane
              rooms={rooms}
              activeRoomId={activeRoom.id}
              query={query}
            />
          }
          header={<StageBar initialRoom={activeRoom} query={query} />}
          context={
            <LoungePane
              initialRoom={activeRoom}
              totalViewers={totalViewers}
              query={query}
            />
          }
        >
          <div
            class={css.stageScroll}
            id={`hg-stage-scroll-${activeRoom.id}`}
            data-stage-scroll=''
          >
            <div class={css.theaterWrap}>
              <Theater
                initialRoom={activeRoom}
                host={host}
                meMood={me.mood}
                totalViewers={totalViewers}
                pct={pct}
                seatAvatars={seatAvatars}
                saved={savedIds.includes(activeRoom.id)}
                query={query}
              />

              <Details initialRoom={activeRoom} query={query} />
            </div>
          </div>
        </Window>

        <Overlays
          me={me}
          rooms={allRooms}
          activeRoomId={activeRoom.id}
          compact={query.compact}
        />
      </div>
    </Shell>
  )
}
