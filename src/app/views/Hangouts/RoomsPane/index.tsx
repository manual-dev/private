import { Avatar, Icon } from '#ui'
import { WindowSidebar } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { RoomsPaneMember } from './api.ts'

export interface RoomsPaneQuery {
  vibe: string
  q: string
  layout: 'side' | 'below' | 'cinema'
  tab: 'overview' | 'queue' | 'polls' | 'moments'
  panel: 'chat' | 'people' | 'queue'
  lights: 'on' | 'dim'
  admin: boolean
  compact: boolean
}

export interface RoomsPaneRoom {
  id: string
  name: string
  vibe: string
  status: 'live' | 'replay'
  thumb: string
  nowPlaying: string
  intermission: boolean
  viewers: string[]
  quietCount: number
}

const VIBE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Music', label: 'Music' },
  { id: 'Cinema', label: 'Cinema' },
  { id: 'Nature', label: 'Nature' },
  { id: 'Saved', label: 'Saved' }
] as const

function buildHref(
  roomId: string | null,
  query: RoomsPaneQuery,
  overrides: Partial<RoomsPaneQuery> = {}
): string {
  const params = new URLSearchParams()
  const vibe = overrides.vibe ?? query.vibe
  const q = overrides.q ?? query.q
  const layout = overrides.layout ?? query.layout
  const tab = overrides.tab ?? query.tab
  const panel = overrides.panel ?? query.panel
  const lights = overrides.lights ?? query.lights
  const admin = overrides.admin ?? query.admin
  const compact = overrides.compact ?? query.compact
  if (vibe && vibe !== 'all') {
    params.set('vibe', vibe)
  }
  if (q) {
    params.set('q', q)
  }
  if (layout && layout !== 'side') {
    params.set('layout', layout)
  }
  if (tab && tab !== 'overview') {
    params.set('tab', tab)
  }
  if (panel && panel !== 'chat') {
    params.set('panel', panel)
  }
  if (lights === 'dim') {
    params.set('lights', 'dim')
  }
  if (admin) {
    params.set('admin', 'true')
  }
  if (compact) {
    params.set('compact', 'true')
  }
  const qs = params.toString()
  const base = roomId
    ? `/hangouts/${encodeURIComponent(roomId)}`
    : '/hangouts'
  return qs ? `${base}?${qs}` : base
}

function RoomRow({
  room,
  members,
  isActive,
  query
}: {
  room: RoomsPaneRoom
  members: Record<string, RoomsPaneMember>
  isActive: boolean
  query: RoomsPaneQuery
}) {
  const total = room.viewers.length + room.quietCount + 1
  let statusLabel = 'Live'
  if (room.intermission) {
    statusLabel = 'Intermission'
  } else if (room.status === 'replay') {
    statusLabel = 'Replay'
  }
  const avatars = room.viewers
    .slice(0, 3)
    .map((id) => members[id])
    .filter((m): m is RoomsPaneMember => Boolean(m))
  const href = buildHref(room.id, query)

  return (
    <a
      key={room.id}
      href={href}
      class={css.roomRow}
      data-open-room={room.id}
      data-active={isActive ? 'true' : 'false'}
      aria-current={isActive ? 'page' : undefined}
    >
      <div class={css.rThumb}>
        <img
          src={room.thumb}
          alt=''
          referrerPolicy='no-referrer'
          loading='lazy'
        />
      </div>
      <div class={css.rBody}>
        <div class={css.rMeta}>
          <span
            class={css.rStatus}
            data-status={
              room.status === 'replay' || room.intermission
                ? 'muted'
                : 'live'
            }
          >
            {statusLabel}
          </span>
          <span aria-hidden='true'>·</span>
          <span>
            {statusLabel === 'Live' && room.vibe === 'Live'
              ? 'Stream'
              : room.vibe}
          </span>
          <span class={css.rSpacer} />
          <span class={css.rCount}>{total}</span>
        </div>
        <strong class={css.rTitle}>{room.name}</strong>
        <div class={css.rFoot}>
          <div
            class={css.avatarStack}
            data-size='sm'
            aria-hidden='true'
          >
            {avatars.map((m) => (
              <Avatar
                key={m.id}
                src={m.avatar}
                alt=''
                referrerPolicy='no-referrer'
                data-illus={m.illus ? 'true' : 'false'}
              />
            ))}
          </div>
          <span class={css.rTrack}>{room.nowPlaying}</span>
        </div>
      </div>
    </a>
  )
}

export async function RoomsPane({
  rooms,
  activeRoomId,
  query
}: {
  rooms: RoomsPaneRoom[]
  activeRoomId: string
  query: RoomsPaneQuery
}) {
  const members = await api.getRoomsPaneMembers()

  const headActions = (
    <a
      href={buildHref(activeRoomId, query, { admin: !query.admin })}
      class={css.textBtn}
      id='hg-admin-mode-btn'
      aria-pressed={query.admin ? 'true' : 'false'}
      title='Toggle host moderation controls'
    >
      Host mode
    </a>
  )

  const controls = (
    <div class={css.roomsControls}>
      <form
        method='get'
        action={`/hangouts/${encodeURIComponent(activeRoomId)}`}
        class={css.search}
      >
        <Icon
          name='magnifying-glass'
          size={14}
        />
        {query.vibe !== 'all' ? (
          <input
            type='hidden'
            name='vibe'
            value={query.vibe}
          />
        ) : null}
        {query.layout !== 'side' ? (
          <input
            type='hidden'
            name='layout'
            value={query.layout}
          />
        ) : null}
        {query.tab !== 'overview' ? (
          <input
            type='hidden'
            name='tab'
            value={query.tab}
          />
        ) : null}
        {query.panel !== 'chat' ? (
          <input
            type='hidden'
            name='panel'
            value={query.panel}
          />
        ) : null}
        {query.lights === 'dim' ? (
          <input
            type='hidden'
            name='lights'
            value='dim'
          />
        ) : null}
        {query.admin ? (
          <input
            type='hidden'
            name='admin'
            value='true'
          />
        ) : null}
        {query.compact ? (
          <input
            type='hidden'
            name='compact'
            value='true'
          />
        ) : null}
        <input
          id='hg-room-search'
          name='q'
          type='search'
          value={query.q}
          placeholder='Search rooms, tracks, topics…'
          aria-label='Filter hangout rooms'
        />
      </form>

      <nav
        class={css.filterTabs}
        id='hg-vibe-filter'
        aria-label='Filter rooms by vibe'
      >
        {VIBE_FILTERS.map((f) => {
          const active = f.id === query.vibe
          const href = buildHref(null, query, { vibe: f.id })
          return (
            <a
              key={f.id}
              href={href}
              class={css.ftab}
              data-vibe-filter={f.id}
              aria-selected={active ? 'true' : 'false'}
              data-active={active ? 'true' : 'false'}
              aria-current={active ? 'page' : undefined}
            >
              {f.label}
            </a>
          )
        })}
      </nav>
    </div>
  )

  const footer = (
    <div class={css.roomsFoot}>
      <button
        type='button'
        class={css.actionPrimary}
        data-full='true'
        data-action='create-room'
        onclick={browser.openCreateRoomModal}
      >
        <Icon
          name='plus'
          size={14}
        />
        <span>Start a room</span>
      </button>
    </div>
  )

  return (
    <WindowSidebar
      label='Hangout rooms'
      title='Hangouts'
      count={rooms.length}
      countId='hg-rooms-count'
      headActions={headActions}
      controls={controls}
      footer={footer}
      flush
    >
      <div
        class={css.roomsScroll}
        id='hg-rooms-list'
      >
        {rooms.length > 0 ? (
          rooms.map((room) => (
            <RoomRow
              room={room}
              members={members}
              isActive={room.id === activeRoomId}
              query={query}
            />
          ))
        ) : (
          <p class={css.roomEmpty}>No rooms match this filter.</p>
        )}
      </div>
    </WindowSidebar>
  )
}
