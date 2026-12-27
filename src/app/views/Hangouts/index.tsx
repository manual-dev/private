import { getContext } from '#context'
import { INITIAL_ROOMS } from './data.ts'
import {
  filterHangoutsRooms,
  HangoutsLayout,
  parseHangoutsVibe
} from './layout.tsx'

export const route = '/hangouts'

export function HangoutsView() {
  const ctx = getContext()
  const vibeFilter = parseHangoutsVibe(ctx.request.url)
  const rooms = filterHangoutsRooms(INITIAL_ROOMS, vibeFilter)
  const activeRoom = rooms[0] ?? INITIAL_ROOMS[0]

  return (
    <HangoutsLayout
      activeRoom={activeRoom}
      vibeFilter={vibeFilter}
      isRouteRoom={false}
    />
  )
}

export default HangoutsView
