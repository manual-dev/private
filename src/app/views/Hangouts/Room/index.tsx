import { getContext } from '#context'
import { INITIAL_ROOMS } from '../data.ts'
import { HangoutsLayout } from '../layout.tsx'
import { parseHangoutsQuery } from '../query.ts'
import NotFoundView from '../../NotFound/index.tsx'

export const route = '/hangouts/:id'

export function HangoutsRoomView() {
  const ctx = getContext()
  const roomId = ctx.params?.id ?? ''
  const room = INITIAL_ROOMS.find((r) => r.id === roomId)

  if (!room) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const query = parseHangoutsQuery(ctx.request.url)

  return (
    <HangoutsLayout
      activeRoom={room}
      query={query}
      isRouteRoom
    />
  )
}

export default HangoutsRoomView
