import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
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
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM ${new RecordId('hangout_room', roomId)} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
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
