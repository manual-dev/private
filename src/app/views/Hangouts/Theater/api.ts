import { asRoot, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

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
  const roomId = str(data.roomId)
  const label = str(data.label).slice(0, 180)
  if (!roomId || !label) {
    return
  }

  const atSec = Math.max(0, Number(data.atSec ?? 0) || 0)
  const moment: MomentItem = {
    id: `mo-${Date.now()}`,
    atSec,
    label,
    authorId: CURRENT_USER_ID,
    shared: true
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ moments?: MomentItem[] }>`
      SELECT moments FROM type::record('hangout_room', ${roomId})
    `
    const moments = Array.isArray(row?.moments)
      ? [...row.moments, moment]
      : [moment]
    await surql`
      UPDATE type::record('hangout_room', ${roomId}) SET moments = ${moments}
    `
  })
}

export async function toggleSavedHangoutRoom({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: string }>`
      SELECT id FROM subscribes
      WHERE in = type::record('user', ${CURRENT_USER_ID})
        AND out = type::record('hangout_room', ${roomId})
      LIMIT 1
    `
    if (existing) {
      await surql`
        DELETE subscribes
        WHERE in = type::record('user', ${CURRENT_USER_ID})
          AND out = type::record('hangout_room', ${roomId})
      `
      return
    }
    await surql`
      RELATE type::record('user', ${CURRENT_USER_ID})->subscribes->type::record('hangout_room', ${roomId})
    `
  })
}

export async function toggleHangoutIntermission({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ intermission?: boolean }>`
      SELECT intermission FROM type::record('hangout_room', ${roomId})
    `
    await surql`
      UPDATE type::record('hangout_room', ${roomId})
      SET intermission = ${!row?.intermission}
    `
  })
}

export async function toggleHangoutEmojiOnly({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ emoji_only?: boolean }>`
      SELECT emoji_only FROM type::record('hangout_room', ${roomId})
    `
    await surql`
      UPDATE type::record('hangout_room', ${roomId})
      SET emoji_only = ${!row?.emoji_only}
    `
  })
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
  await asRoot(
    () => surql`
      UPDATE type::record('hangout_room', ${roomId}) SET slow_mode = ${slowMode}
    `
  )
}

export async function clearHangoutChat({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await asRoot(
    () => surql`
      DELETE hangout_message WHERE room = type::record('hangout_room', ${roomId})
    `
  )
}

export async function updateHangoutMood({
  data
}: ActionContext): Promise<void> {
  const mood = str(data.mood).slice(0, 40)
  if (!mood) {
    return
  }
  await asRoot(
    () => surql`
      UPDATE type::record('user', ${CURRENT_USER_ID}) SET mood = ${mood}
    `
  )
}
