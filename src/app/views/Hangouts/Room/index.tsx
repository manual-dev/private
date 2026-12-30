import { getContext } from '#context'
import { rawId, surqlOne } from '#database'
import NotFoundView from '../../NotFound/index.tsx'
import { HangoutsLayout } from '../layout.tsx'

export const route = '/hangouts/:id'

export async function HangoutsRoomView() {
  const ctx = getContext()
  const roomId = ctx.params?.id ?? ''
  const [row, err] = await surqlOne<{ id: string }>`
    SELECT id FROM type::record('hangout_room', ${roomId})
  `
  if (err) {
    throw err
  }
  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return (
    <HangoutsLayout
      roomId={rawId(row.id)}
      isRouteRoom
    />
  )
}

export default HangoutsRoomView
