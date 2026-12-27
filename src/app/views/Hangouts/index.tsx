import { getContext } from '#context'
import { INITIAL_ROOMS } from './data.ts'
import { filterHangoutsRooms, HangoutsLayout } from './layout.tsx'
import { parseHangoutsQuery } from './query.ts'

export const route = '/hangouts'

export function HangoutsView() {
  const ctx = getContext()
  const query = parseHangoutsQuery(ctx.request.url)
  const rooms = filterHangoutsRooms(INITIAL_ROOMS, query.vibe)
  const activeRoom = rooms[0] ?? INITIAL_ROOMS[0]

  return (
    <HangoutsLayout
      activeRoom={activeRoom}
      query={query}
      isRouteRoom={false}
    />
  )
}

export default HangoutsView
