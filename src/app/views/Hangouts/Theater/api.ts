import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

interface MomentItem {
  id: string
  atSec: number
  label: string
  authorId: string
  shared: boolean
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function addHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const label = str(data.label).slice(0, 180)
  if (!roomId || !label) return

  const atSec = Math.max(0, Number(data.atSec ?? 0) || 0)
  const moment: MomentItem = {
    id: `mo-${Date.now()}`,
    atSec,
    label,
    authorId: user.id,
    shared: true
  }
  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ moments?: MomentItem[] }>]>(surql`
      SELECT moments FROM ${roomRec} LIMIT 1
    `)
    .collect()
  const moments = Array.isArray(rows?.[0]?.moments)
    ? [...rows[0].moments, moment]
    : [moment]
  await db
    .query(surql`UPDATE ${roomRec} SET moments = ${moments}`)
    .collect()
}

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
  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM subscribes WHERE in = ${uRec} AND out = ${roomRec} LIMIT 1
    `)
    .collect()
  if (existing?.[0]) {
    await db
      .query(surql`DELETE subscribes WHERE in = ${uRec} AND out = ${roomRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${uRec}->subscribes->${roomRec}`)
      .collect()
  }
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ intermission?: boolean }>]>(surql`
      SELECT intermission FROM ${roomRec} LIMIT 1
    `)
    .collect()
  await db
    .query(surql`UPDATE ${roomRec} SET intermission = ${!rows?.[0]?.intermission}`)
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
  const roomRec = new RecordId('hangout_room', roomId)
  const [rows] = await db
    .query<[Array<{ emoji_only?: boolean }>]>(surql`
      SELECT emoji_only FROM ${roomRec} LIMIT 1
    `)
    .collect()
  await db
    .query(surql`UPDATE ${roomRec} SET emoji_only = ${!rows?.[0]?.emoji_only}`)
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
