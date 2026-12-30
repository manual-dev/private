import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function addHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const label = str(data.label).slice(0, 180)
  if (!roomId || !label) {
    return
  }

  const atSec = Math.max(0, Number(data.atSec ?? 0) || 0)
  const id = `mo-${Date.now()}`
  await sql`
    INSERT INTO hangouts_moments (id, room_id, at_sec, label, author_id, shared)
    VALUES (${id}, ${roomId}, ${atSec}, ${label}, ${CURRENT_USER_ID}, 1)
  `
}

export async function toggleSavedHangoutRoom({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  const [rows] = await sql<{ room_id: string }>`
    SELECT room_id FROM hangouts_saved WHERE room_id = ${roomId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM hangouts_saved WHERE room_id = ${roomId}`
    return
  }
  await sql`INSERT INTO hangouts_saved (room_id) VALUES (${roomId})`
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET intermission = CASE WHEN intermission = 1 THEN 0 ELSE 1 END
    WHERE id = ${roomId}
  `
}

export async function toggleHangoutEmojiOnly({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET emoji_only = CASE WHEN emoji_only = 1 THEN 0 ELSE 1 END
    WHERE id = ${roomId}
  `
}

export async function setHangoutSlowMode({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  const slowMode = Math.max(
    0,
    Math.min(60, Number(data.slowMode ?? 0) || 0)
  )
  await sql`
    UPDATE hangouts_rooms SET slow_mode = ${slowMode} WHERE id = ${roomId}
  `
}

export async function clearHangoutChat({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`DELETE FROM hangouts_messages WHERE room_id = ${roomId}`
}

export async function updateHangoutMood({
  data
}: ActionContext): Promise<void> {
  const mood = str(data.mood).slice(0, 40)
  if (!mood) {
    return
  }
  await sql`
    UPDATE users SET mood = ${mood} WHERE id = ${CURRENT_USER_ID}
  `
}
