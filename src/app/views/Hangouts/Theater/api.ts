import { RecordId, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export { addHangoutMoment } from '../Details/api.ts'

export async function toggleSavedHangoutRoom({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return

  await toggleUserEdge(
    'subscribes',
    user.id,
    new RecordId('hangout_room', roomId)
  )
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getOrm()
  const roomRec = new RecordId('hangout_room', roomId)
  const [room] = await db
    .select(roomRec)
    .return((r) => ({ intermission: r.intermission }))
  await db
    .update(roomRec)
    .set({ intermission: !Boolean(room?.intermission) })
}

export async function toggleHangoutEmojiOnly({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getOrm()
  const roomRec = new RecordId('hangout_room', roomId)
  const [room] = await db
    .select(roomRec)
    .return((r) => ({ emoji_only: r.emoji_only }))
  await db
    .update(roomRec)
    .set({ emoji_only: !Boolean(room?.emoji_only) })
}

export async function setHangoutSlowMode({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const slowMode = Math.max(
    0,
    Math.min(60, Number(data.slowMode ?? 0) || 0)
  )
  const db = await getOrm()
  await db
    .update(new RecordId('hangout_room', roomId))
    .set({ slow_mode: slowMode })
}

export async function clearHangoutChat({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getOrm()
  await db
    .delete('hangout_message')
    .where((m) => m.room.eq(new RecordId('hangout_room', roomId)))
}

export async function updateHangoutMood({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const mood = str(data.mood).slice(0, 40)
  if (!mood) return
  const db = await getOrm()
  await db.update(new RecordId('user', user.id)).set({ mood })
}
