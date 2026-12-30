import { RecordId, getSession, idStr, surql } from '#database'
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

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const roomRec = new RecordId('hangout_room', roomId)
  await db
    .query(surql`
      IF count(SELECT id FROM subscribes WHERE in = ${uRec} AND out = ${roomRec}) > 0 {
        DELETE subscribes WHERE in = ${uRec} AND out = ${roomRec};
      } ELSE {
        RELATE ${uRec}->subscribes->${roomRec};
      };
    `)
    .collect()
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('hangout_room', roomId)} SET intermission = !intermission
    `)
    .collect()
}

export async function toggleHangoutEmojiOnly({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('hangout_room', roomId)} SET emoji_only = !emoji_only
    `)
    .collect()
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
  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('hangout_room', roomId)} SET slow_mode = ${slowMode}
    `)
    .collect()
}

export async function clearHangoutChat({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getSession()
  await db
    .query(surql`
      DELETE hangout_message WHERE room = ${new RecordId('hangout_room', roomId)}
    `)
    .collect()
}

export async function updateHangoutMood({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const mood = str(data.mood).slice(0, 40)
  if (!mood) return
  const db = await getSession()
  await db
    .query(surql`UPDATE ${new RecordId('user', user.id)} SET mood = ${mood}`)
    .collect()
}
