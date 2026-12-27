import { Icon } from '#ui'
import { WindowSidebar } from '../../Window/index.tsx'
import * as hangoutsData from '../data.ts'
import type { HangoutRoom } from '../data.ts'
import { getRoomTotal } from '../shared.tsx'
import { VIBE_FILTERS } from './data.ts'
import * as css from './style.css'
function RoomRow({
  room,
  isActive
}: {
  room: HangoutRoom
  isActive: boolean
}) {
  const total = getRoomTotal(room)
  const statusLabel = room.intermission
    ? 'Intermission'
    : room.status === 'replay'
      ? 'Replay'
      : 'Live'
  const avatars = room.viewers
    .slice(0, 3)
    .map((id) => hangoutsData.MEMBERS[id])
    .filter(Boolean)

  return (
    <button
      key={room.id}
      type='button'
      class={css.roomRow}
      data-open-room={room.id}
      data-active={isActive ? 'true' : 'false'}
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
              <img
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
    </button>
  )
}

export function RoomsPane() {
  const headActions = (
    <button
      type='button'
      class={css.textBtn}
      id='hg-admin-mode-btn'
      aria-pressed='false'
      title='Toggle host moderation controls'
    >
      Host mode
    </button>
  )

  const controls = (
    <div class={css.roomsControls}>
      <div class={css.search}>
        <Icon name='magnifying-glass' size={14} />
        <input
          id='hg-room-search'
          type='search'
          placeholder='Search rooms, tracks, topics…'
          aria-label='Filter hangout rooms'
        />
      </div>

      <div
        class={css.filterTabs}
        id='hg-vibe-filter'
        role='tablist'
        aria-label='Filter rooms by vibe'
      >
        {VIBE_FILTERS.map((f) => (
          <button
            key={f.id}
            type='button'
            class={css.ftab}
            role='tab'
            data-vibe-filter={f.id}
            aria-selected={f.id === 'all' ? 'true' : 'false'}
            data-active={f.id === 'all' ? 'true' : 'false'}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )

  const footer = (
    <div class={css.roomsFoot}>
      <button
        type='button'
        class={css.primaryBtn}
        data-full='true'
        data-action='create-room'
      >
        <Icon name='plus' size={14} />
        <span>Start a room</span>
      </button>
    </div>
  )

  return (
    <WindowSidebar
      label='Hangout rooms'
      title='Hangouts'
      count={hangoutsData.INITIAL_ROOMS.length}
      countId='hg-rooms-count'
      headActions={headActions}
      controls={controls}
      footer={footer}
      flush
    >
      <div class={css.roomsScroll} id='hg-rooms-list'>
        {hangoutsData.INITIAL_ROOMS.map((room, idx) => (
          <RoomRow room={room} isActive={idx === 0} />
        ))}
      </div>
    </WindowSidebar>
  )
}
