import { RecordId, getSession, idStr, surql } from '#database'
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
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name: string
          mood?: string
          avatar?: string
          illustrated?: boolean
        }>
      ]
    >(surql`SELECT id, name, mood, avatar, illustrated FROM user`)
    .collect()
  const out: Record<string, LoungeMember> = {}
  for (const row of rows ?? []) {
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
  const db = await getSession()
  await db
    .query(surql`UPDATE ${new RecordId('hangout_room', roomId)} SET pinned = ''`)
    .collect()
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
  const replyTo = rawReply ? new RecordId('hangout_message', rawReply) : undefined
  const db = await getSession()
  const roomRec = new RecordId('hangout_room', roomId)

  await db
    .query(surql`
      CREATE hangout_message CONTENT {
        room: ${roomRec},
        author: ${new RecordId('user', user.id)},
        body: ${text},
        spoiler: ${spoiler},
        reply_to: ${replyTo},
        is_system: false
      }
    `)
    .collect()
}

export async function reactHangoutMessage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const messageId = idStr(str(data.messageId))
  const emoji = str(data.emoji)
  if (!messageId || !emoji || emoji.length > 16) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const msgRec = new RecordId('hangout_message', messageId)

  await db
    .query(surql`
      IF count(SELECT id FROM reacted WHERE in = ${uRec} AND out = ${msgRec} AND emoji = ${emoji}) > 0 {
        DELETE reacted WHERE in = ${uRec} AND out = ${msgRec} AND emoji = ${emoji};
      } ELSE {
        RELATE ${uRec}->reacted->${msgRec} SET emoji = ${emoji};
      };
    `)
    .collect()
}

export {
  playHangoutQueueItem,
  voteHangoutPoll,
  voteHangoutQueue
} from '../Details/api.ts'
