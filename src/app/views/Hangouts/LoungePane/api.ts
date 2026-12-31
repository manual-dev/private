import { RecordId, and, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface LoungeMember {
  id: string
  name: string
  mood: string
  avatar: string
  illus: boolean
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function getLoungeMembersMap(): Promise<
  Record<string, LoungeMember>
> {
  const db = await getOrm()
  const rows = await db.select('user').return((u) => ({
    id: u.id,
    name: u.name,
    mood: u.mood,
    avatar: u.avatar,
    illustrated: u.illustrated
  }))
  const out: Record<string, LoungeMember> = {}
  for (const row of rows) {
    const id = idStr(row.id)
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
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  if (!roomId) return
  const db = await getOrm()
  await db
    .update(new RecordId('hangout_room', roomId))
    .set({ pinned: '' })
}

export async function postHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const text = str(data.text).slice(0, 500)
  if (!roomId || !text) return

  const spoiler = data.spoiler === 'true' || data.spoiler === 'on'
  const rawReply = idStr(str(data.replyTo))
  const replyTo = rawReply
    ? new RecordId('hangout_message', rawReply)
    : undefined
  const db = await getOrm()

  await db.create('hangout_message').content({
    room: new RecordId('hangout_room', roomId),
    author: new RecordId('user', user.id),
    body: text,
    spoiler,
    reply_to: replyTo,
    is_system: false,
    sort_order: 0,
    created_at: new Date()
  })
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId = idStr(str(data.messageId))
  const emoji = str(data.emoji)
  if (!messageId || !emoji || emoji.length > 16) return

  const db = await getOrm()
  const uRec = new RecordId('user', user.id)
  const msgRec = new RecordId('hangout_message', messageId)

  const existing = await db
    .select('reacted')
    .where((r) =>
      and(r.in.eq(uRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
    )
    .limit(1)
    .return((r) => ({ id: r.id }))

  if (existing.length > 0) {
    await db
      .delete('reacted')
      .where((r) =>
        and(r.in.eq(uRec), r.out.eq(msgRec as never), r.emoji.eq(emoji))
      )
  } else {
    await db
      .relate('reacted', uRec, msgRec)
      .set({ emoji, created_at: new Date() })
  }
}

export {
  playHangoutQueueItem,
  voteHangoutPoll,
  voteHangoutQueue
} from '../Details/api.ts'
