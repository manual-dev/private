import { asRoot, rawId, surql, surqlOne } from '#database'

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
  mood?: string
  avatar?: string
  illustrated?: boolean
}

interface PollOption {
  label: string
  votes: number
}

interface QueueItem {
  id: string
  title: string
  ytId: string
  by: string
  duration: string
  thumb: string
  votes: number
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLoungeMembersMap(): Promise<
  Record<string, LoungeMember>
> {
  const [rows, err] = await surql<MemberRow>`
    SELECT id, name, mood, avatar, illustrated FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, LoungeMember> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = {
      id,
      name: row.name,
      mood: row.mood ?? '',
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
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
  await asRoot(
    () => surql`
      UPDATE type::record('hangout_room', ${roomId}) SET pinned = ''
    `
  )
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
    data.spoiler === 'true' || data.spoiler === 'on'
  const replyTo = str(data.replyTo) || null
  const now = new Date()
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const id = `msg-${Date.now()}`

  await asRoot(async () => {
    const [maxRows] = await surql<{ sort_order?: number }>`
      SELECT sort_order FROM hangout_message
      WHERE room = type::record('hangout_room', ${roomId})
      ORDER BY sort_order DESC
      LIMIT 1
    `
    const nextOrder = Number(maxRows?.[0]?.sort_order ?? 0) + 1

    await surql`
      CREATE type::record('hangout_message', ${id}) CONTENT {
        room: type::record('hangout_room', ${roomId}),
        author: type::record('user', ${CURRENT_USER_ID}),
        time_label: ${timeLabel},
        text: ${text},
        body: ${text},
        spoiler: ${spoiler},
        reply_to: ${replyTo},
        reactions: {},
        is_system: false,
        sort_order: ${nextOrder},
        created_at: time::unix(time::now())
      };
      RELATE type::record('user', ${CURRENT_USER_ID})->authored->type::record('hangout_message', ${id});
    `
  })
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const messageId = str(data.messageId)
  const emoji = str(data.emoji)
  if (!messageId || !emoji) {
    return
  }

  await asRoot(async () => {
    const [row, err] = await surqlOne<{
      reactions?: Record<string, number>
    }>`
      SELECT reactions FROM type::record('hangout_message', ${messageId})
    `
    if (err || !row) {
      return
    }
    const reactions: Record<string, number> =
      row.reactions && typeof row.reactions === 'object'
        ? { ...row.reactions }
        : {}
    reactions[emoji] = Number(reactions[emoji] ?? 0) + 1
    await surql`
      UPDATE type::record('hangout_message', ${messageId})
      SET reactions = ${reactions}
    `
  })
}

export async function voteHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const pollId = str(data.pollId)
  const optionIdx = Number(data.optionIdx)
  if (!pollId || !Number.isInteger(optionIdx) || optionIdx < 0) {
    return
  }

  await asRoot(async () => {
    const [row, err] = await surqlOne<{ options?: PollOption[] }>`
      SELECT options FROM type::record('hangout_poll', ${pollId})
    `
    if (err || !row || !Array.isArray(row.options)) {
      return
    }
    const options = row.options.map((o) => ({ ...o }))
    if (!options[optionIdx]) {
      return
    }
    options[optionIdx] = {
      ...options[optionIdx],
      votes: Number(options[optionIdx].votes) + 1
    }
    await surql`
      UPDATE type::record('hangout_poll', ${pollId}) SET options = ${options}
    `
  })
}

export async function voteHangoutQueue({
  data
}: ActionContext): Promise<void> {
  const queueId = str(data.queueId)
  if (!queueId) {
    return
  }

  await asRoot(async () => {
    const [rooms] = await surql<{ id: string; queue?: QueueItem[] }>`
      SELECT id, queue FROM hangout_room
    `
    for (const room of rooms ?? []) {
      if (!Array.isArray(room.queue)) {
        continue
      }
      const idx = room.queue.findIndex((q) => q.id === queueId)
      if (idx === -1) {
        continue
      }
      const next = room.queue.map((q, i) =>
        i === idx ? { ...q, votes: Number(q.votes) + 1 } : q
      )
      await surql`
        UPDATE type::record('hangout_room', ${rawId(room.id)}) SET queue = ${next}
      `
      return
    }
  })
}

export async function playHangoutQueueItem({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const queueId = str(data.queueId)
  if (!roomId || !queueId) {
    return
  }
  await asRoot(async () => {
    const [row] = await surqlOne<{ queue?: QueueItem[] }>`
      SELECT queue FROM type::record('hangout_room', ${roomId})
    `
    const queue = Array.isArray(row?.queue) ? row.queue : []
    const item = queue.find((q) => q.id === queueId)
    if (!item) {
      return
    }
    const remaining = queue.filter((q) => q.id !== queueId)
    await surql`
      UPDATE type::record('hangout_room', ${roomId})
      SET yt_id = ${item.ytId},
          now_playing = ${item.title},
          thumb = ${item.thumb},
          elapsed_sec = 0,
          intermission = false,
          started_label = 'Just started',
          queue = ${remaining}
    `
  })
}
