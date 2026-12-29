import { getContext } from '#context'
import { filterHangoutsRooms, HangoutsLayout } from './layout.tsx'
import { listHangoutRooms, listSavedRoomIds } from './api.ts'
import { parseHangoutsQuery } from './href.ts'

export const route = '/hangouts'

export async function HangoutsView() {
  const ctx = getContext()
  const query = parseHangoutsQuery(ctx.request.url)
  const [allRooms, savedIds] = await Promise.all([
    listHangoutRooms(),
    listSavedRoomIds()
  ])
  const rooms = filterHangoutsRooms(allRooms, query.vibe, savedIds, query.q)
  const activeRoom = rooms[0] ?? allRooms[0]

  if (!activeRoom) {
    return null
  }

  return (
    <HangoutsLayout
      activeRoom={activeRoom}
      query={query}
      isRouteRoom={false}
    />
  )
}

export default HangoutsView
