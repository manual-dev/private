import { getContext } from '#context'
import NotFoundView from '../../NotFound/index.tsx'
import { HangoutsLayout } from '../layout.tsx'
import { getHangoutRoomById } from '../queries.ts'
import { parseHangoutsQuery } from '../query.ts'

export const route = '/hangouts/:id'

export async function HangoutsRoomView() {
  const ctx = getContext()
  const roomId = ctx.params?.id ?? ''
  const room = await getHangoutRoomById(roomId)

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
