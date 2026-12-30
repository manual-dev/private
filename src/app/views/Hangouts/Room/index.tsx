import { getContext } from '#context'
import { sql } from '#database'
import NotFoundView from '../../NotFound/index.tsx'
import { HangoutsLayout } from '../layout.tsx'

export const route = '/hangouts/:id'

export async function HangoutsRoomView() {
  const ctx = getContext()
  const roomId = ctx.params?.id ?? ''
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM hangouts_rooms WHERE id = ${roomId} LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!rows[0]) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return (
    <HangoutsLayout
      roomId={rows[0].id}
      isRouteRoom
    />
  )
}

export default HangoutsRoomView
