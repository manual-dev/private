import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface DetailsMember {
  id: string
  name: string
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function parseYouTubeId(raw: string): string {
  const trimmed = raw.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
  try {
    const u = new URL(trimmed)
    const v = u.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg
  } catch {
    // ignore malformed URL
  }
  return 'jfKfPfyJRdk'
}

export async function getDetailsMembersMap(): Promise<
  Record<string, DetailsMember>
> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId; name: string }>]>(surql`
      SELECT id, name FROM user
    `)
    .collect()
  const out: Record<string, DetailsMember> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = { id, name: row.name }
  }
  return out
}

export async function addHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const url = str(data.url)
  if (!roomId || !url) return

  const ytId = parseYouTubeId(url)
  const title =
    str(data.title).slice(0, 120) || `Queued stream (${ytId})`

  const db = await getSession()
  await db
    .query(surql`
      CREATE hangout_queue_item CONTENT {
        room: ${new RecordId('hangout_room', roomId)},
        author: ${new RecordId('user', user.id)},
        title: ${title},
        yt_id: ${ytId},
        duration_sec: 180,
        status: 'queued'
      }
    `)
    .collect()
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const queueId = idStr(str(data.queueId))
  if (!queueId) return

  const db = await getSession()
  const qRec = new RecordId('hangout_queue_item', queueId)
  const meRec = new RecordId('user', user.id)

  await db
    .query(surql`
      IF count(SELECT id FROM voted WHERE in = ${meRec} AND out = ${qRec}) > 0 {
        DELETE voted WHERE in = ${meRec} AND out = ${qRec};
      } ELSE {
        RELATE ${meRec}->voted->${qRec};
      };
    `)
    .collect()
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const queueId = idStr(str(data.queueId))
  if (!roomId || !queueId) return

  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)
  const qRec = new RecordId('hangout_queue_item', queueId)
  const [rows] = await db
    .query<[Array<{ title?: string; yt_id?: string | null }>]>(surql`
      SELECT title, yt_id FROM ${qRec} WHERE room = ${roomRec} LIMIT 1
    `)
    .collect()
  const item = rows?.[0]
  if (!item) return

  await db
    .query(surql`
      UPDATE ${roomRec}
      SET yt_id = ${item.yt_id || 'jfKfPfyJRdk'},
          now_playing = ${item.title ?? 'Live Stream'},
          elapsed_sec = 0,
          intermission = false,
          started_at = time::now();
      UPDATE ${qRec} SET status = 'playing';
    `)
    .collect()
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pollId = idStr(str(data.pollId))
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) return

  const db = await getSession()
  const pollRec = new RecordId('hangout_poll', pollId)
  const meRec = new RecordId('user', user.id)
  const [rows] = await db
    .query<[Array<{ options?: Array<{ id?: string; label: string }> }>]>(surql`
      SELECT options FROM ${pollRec} LIMIT 1
    `)
    .collect()
  const opt = rows?.[0]?.options?.[optionIdx]
  if (!opt) return
  const optionId = opt.id ?? String(optionIdx)

  await db
    .query(surql`
      IF count(SELECT id FROM voted WHERE in = ${meRec} AND out = ${pollRec}) > 0 {
        UPDATE voted SET option_id = ${optionId} WHERE in = ${meRec} AND out = ${pollRec};
      } ELSE {
        RELATE ${meRec}->voted->${pollRec} SET option_id = ${optionId};
      };
    `)
    .collect()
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
  const db = await getSession()
  await db
    .query(surql`
      CREATE hangout_moment CONTENT {
        room: ${new RecordId('hangout_room', roomId)},
        author: ${new RecordId('user', user.id)},
        time_sec: ${atSec},
        note: ${label}
      }
    `)
    .collect()
}

export async function deleteHangoutMoment({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const momentId = idStr(str(data.momentId))
  if (!momentId) return

  const db = await getSession()
  await db
    .query(surql`DELETE ${new RecordId('hangout_moment', momentId)}`)
    .collect()
}
