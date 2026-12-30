import { getContext } from '#context'
import { CommandPalette } from '#sense'
import { getCurrentUser } from '../../lib/auth.ts'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as api from './api.ts'
import { CreatePollDialog } from './CreatePollDialog/index.tsx'
import { CreateRoomDialog } from './CreateRoomDialog/index.tsx'
import { Details } from './Details/index.tsx'
import { EmojiPopover } from './EmojiPopover/index.tsx'
import { LoungePane } from './LoungePane/index.tsx'
import { PrefsPopover } from './PrefsPopover/index.tsx'
import { RoomsPane } from './RoomsPane/index.tsx'
import { StageBar } from './StageBar/index.tsx'
import { StreamUrlDialog } from './StreamUrlDialog/index.tsx'
import * as css from './style.css'
import { Theater } from './Theater/index.tsx'

import type { HangoutRoom } from './api.ts'

const VALID_VIBES = new Set([
  'all',
  'Live',
  'Music',
  'Cinema',
  'Nature',
  'Saved'
])
const VALID_LAYOUTS = new Set(['side', 'below', 'cinema'])
const VALID_TABS = new Set(['overview', 'queue', 'polls', 'moments'])
const VALID_PANELS = new Set(['chat', 'people', 'queue'])

interface HangoutsQueryState {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

function parseQuery(urlString: string): HangoutsQueryState {
  const sp = new URL(urlString).searchParams
  const rawVibe = sp.get('vibe') ?? 'all'
  const rawLayout = sp.get('layout') ?? 'side'
  const rawTab = sp.get('tab') ?? 'overview'
  const rawPanel = sp.get('panel') ?? 'chat'

  return {
    vibe: VALID_VIBES.has(rawVibe) ? rawVibe : 'all',
    q: (sp.get('q') ?? '').trim(),
    layout: VALID_LAYOUTS.has(rawLayout)
      ? (rawLayout as HangoutsQueryState['layout'])
      : 'side',
    tab: VALID_TABS.has(rawTab)
      ? (rawTab as HangoutsQueryState['tab'])
      : 'overview',
    panel: VALID_PANELS.has(rawPanel)
      ? (rawPanel as HangoutsQueryState['panel'])
      : 'chat',
    lights: sp.get('lights') === 'dim' ? 'dim' : 'on',
    admin: sp.get('admin') === 'true',
    compact: sp.get('compact') === 'true'
  }
}

function filterRooms(
  rooms: HangoutRoom[],
  vibe: string,
  savedIds: string[],
  q: string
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
      const hay =
        `${r.name} ${r.nowPlaying} ${r.vibe} ${r.topics.join(' ')}`.toLowerCase()
      if (!hay.includes(needle)) {
        return false
      }
    }
    return true
  })
}

export async function HangoutsLayout({
  roomId,
  isRouteRoom
}: {
  roomId?: string
  isRouteRoom: boolean
}) {
  const ctx = getContext()
  const query = parseQuery(ctx.request.url)
  const { allRooms, members, savedIds } =
    await api.loadHangoutsPageData()
  const rooms = filterRooms(allRooms, query.vibe, savedIds, query.q)
  const activeRoom = roomId
    ? allRooms.find((r) => r.id === roomId)
    : (rooms[0] ?? allRooms[0])

  if (!activeRoom) {
    return null
  }

  const user = await getCurrentUser()
  const host =
    members[activeRoom.hostId] ?? Object.values(members)[0]!
  const me =
    (user ? members[user.id] : undefined) ?? Object.values(members)[0]!
  const totalViewers =
    activeRoom.viewers.length + activeRoom.quietCount + 1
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
          header={
            <StageBar
              initialRoom={activeRoom}
              query={query}
            />
          }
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

              <Details
                initialRoom={activeRoom}
                query={query}
              />
            </div>
          </div>
        </Window>

        <EmojiPopover />
        <PrefsPopover
          me={me}
          compact={query.compact}
        />
        <StreamUrlDialog activeRoomId={activeRoom.id} />
        <CreateRoomDialog />
        <CreatePollDialog activeRoomId={activeRoom.id} />
        <CommandPalette
          id='hg-palette'
          label='Hangout commands'
          placeholder='Jump to room, layout, dim lights, or mark moment…'
          openEvent='hangouts:open-palette'
          items={allRooms.map((room) => ({
            id: room.id,
            label: room.name,
            hint: room.vibe,
            href: `/hangouts/${encodeURIComponent(room.id)}`
          }))}
        />
      </div>
    </Shell>
  )
}
