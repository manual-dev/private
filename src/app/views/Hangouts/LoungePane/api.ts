import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export interface LoungeMember {
  id: string
  name: string
  mood: string
  avatar: string
  illus: boolean
}

interface MemberRow {
  id: string
  name: string
  mood: string
  avatar: string
  illus: number
}

interface PollOption {
  label: string
  votes: number
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLoungeMembersMap(): Promise<
  Record<string, LoungeMember>
> {
  const [rows, err] = await sql<MemberRow>`
    SELECT id, name, mood, avatar, illustrated AS illus FROM users
  `
  if (err) {
    throw err
  }
  const out: Record<string, LoungeMember> = {}
  for (const row of rows) {
    out[row.id] = {
      id: row.id,
      name: row.name,
      mood: row.mood,
      avatar: row.avatar,
      illus: row.illus === 1
    }
  }
  return out
}

export async function dismissHangoutPin({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  if (!roomId) {
    return
  }
  await sql`UPDATE hangouts_rooms SET pinned = '' WHERE id = ${roomId}`
}

export async function postHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const text = str(data.text).slice(0, 500)
  if (!roomId || !text) {
    return
  }

  const spoiler =
    data.spoiler === 'true' || data.spoiler === 'on' ? 1 : 0
  const replyTo = str(data.replyTo) || null
  const now = new Date()
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const id = `msg-${Date.now()}`

  const [maxRows] = await sql<{ m: number | null }>`
    SELECT MAX(sort_order) AS m FROM hangouts_messages WHERE room_id = ${roomId}
  `
  const nextOrder = Number(maxRows[0]?.m ?? 0) + 1

  await sql`
    INSERT INTO hangouts_messages (id, room_id, author_id, time_label, text, spoiler, reply_to, reactions_json, is_system, sort_order)
    VALUES (${id}, ${roomId}, ${CURRENT_USER_ID}, ${timeLabel}, ${text}, ${spoiler}, ${replyTo}, '{}', 0, ${nextOrder})
  `
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const messageId = str(data.messageId)
  const emoji = str(data.emoji)
  if (!messageId || !emoji) {
    return
  }

  const [rows, err] = await sql<{ reactions_json: string }>`
    SELECT reactions_json FROM hangouts_messages WHERE id = ${messageId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  let reactions: Record<string, number> = {}
  try {
    reactions = JSON.parse(rows[0].reactions_json) as Record<
      string,
      number
    >
  } catch {
    reactions = {}
  }

  reactions[emoji] = Number(reactions[emoji] ?? 0) + 1
  await sql`
    UPDATE hangouts_messages SET reactions_json = ${JSON.stringify(reactions)} WHERE id = ${messageId}
  `
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const pollId = str(data.pollId)
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) {
    return
  }

  const [rows, err] = await sql<{ options_json: string }>`
    SELECT options_json FROM hangouts_polls WHERE id = ${pollId} LIMIT 1
  `
  if (err || !rows[0]) {
    return
  }

  let options: PollOption[] = []
  try {
    options = JSON.parse(rows[0].options_json) as PollOption[]
  } catch {
    return
  }

  if (!options[optionIdx]) {
    return
  }
  options[optionIdx] = {
    ...options[optionIdx],
    votes: Number(options[optionIdx].votes) + 1
  }

  await sql`
    UPDATE hangouts_polls SET options_json = ${JSON.stringify(options)} WHERE id = ${pollId}
  `
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const queueId = str(data.queueId)
  if (!queueId) {
    return
  }

  await sql`UPDATE hangouts_queue SET votes = votes + 1 WHERE id = ${queueId}`
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const queueId = str(data.queueId)
  if (!roomId || !queueId) {
    return
  }
  const [rows] = await sql<{
    title: string
    yt_id: string
    thumb: string
  }>`
    SELECT title, yt_id, thumb FROM hangouts_queue WHERE id = ${queueId} AND room_id = ${roomId} LIMIT 1
  `
  const item = rows?.[0]
  if (!item) {
    return
  }
  await sql`
    UPDATE hangouts_rooms
    SET yt_id = ${item.yt_id},
        now_playing = ${item.title},
        thumb = ${item.thumb},
        elapsed_sec = 0,
        intermission = 0,
        started_label = 'Just started'
    WHERE id = ${roomId}
  `
  await sql`DELETE FROM hangouts_queue WHERE id = ${queueId}`
}
