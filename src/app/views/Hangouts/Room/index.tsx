import { getContext } from '#context'
import { RecordId, getOrm, idStr } from '#db'
import NotFoundView from '../../NotFound/index.tsx'
import { HangoutsLayout } from '../layout.tsx'

export const route = '/hangouts/:id'

export async function HangoutsRoomView() {
  const ctx = getContext()
  const roomId = idStr(ctx.params?.id ?? '')
  if (!roomId) {
    ctx.statusCode = 404
    return <NotFoundView />
  }
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('hangout_room', roomId))
    .return((r) => ({ id: r.id }))
  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return (
    <HangoutsLayout
      roomId={idStr(row.id)}
      isRouteRoom
    />
  )
}

export default HangoutsRoomView
