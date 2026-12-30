import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getStageBarConv(convId: string): Promise<{
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  catchupSummary: string | null
  liveHuddleCount: number
} | null> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          kind?: string
          name: string
          topic?: string
          live_huddle_count?: number
        }>
      ]
    >(surql`
      SELECT id, kind, name, topic, live_huddle_count
      FROM ${new RecordId('chat_channel', idStr(convId))}
      LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) return null
  return {
    id: idStr(row.id),
    kind: row.kind === 'dm' ? 'dm' : 'channel',
    name: row.name,
    topic: row.topic ?? '',
    catchupSummary: null,
    liveHuddleCount: Number(row.live_huddle_count ?? 0)
  }
}

export async function getStageBarStripsData(convId: string): Promise<{
  activeConv: {
    id: string
    kind: 'channel' | 'dm'
    name: string
    catchupSummary: string | null
    liveHuddleCount: number
  } | null
  pinnedTexts: string[]
  messageTexts: string[]
  huddleAvatars: string[]
}> {
  const chRec = new RecordId('chat_channel', idStr(convId))
  const db = await getSession()
  const [convRows, msgRows, memberRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          kind?: string
          name: string
          live_huddle_count?: number
        }>,
        Array<{ body?: string; pinned?: boolean; kind?: string }>,
        Array<{ avatar?: string }>
      ]
    >(surql`
      SELECT id, kind, name, live_huddle_count FROM ${chRec} LIMIT 1;

      SELECT body, pinned, kind FROM chat_message
      WHERE channel = ${chRec}
      ORDER BY sort_order ASC, created_at ASC;

      SELECT avatar FROM user WHERE online = true ORDER BY name ASC LIMIT 3;
    `)
    .collect()

  const convRow = convRows?.[0]
  const activeConv = convRow
    ? {
        id: idStr(convRow.id),
        kind: (convRow.kind === 'dm' ? 'dm' : 'channel') as
          | 'channel'
          | 'dm',
        name: convRow.name,
        catchupSummary: null,
        liveHuddleCount: Number(convRow.live_huddle_count ?? 0)
      }
    : null

  return {
    activeConv,
    pinnedTexts: (msgRows ?? [])
      .filter((m) => Boolean(m.pinned) || m.kind === 'decision')
      .map((m) => m.body ?? ''),
    messageTexts: (msgRows ?? []).map((m) => m.body ?? ''),
    huddleAvatars: (memberRows ?? [])
      .map((m) => m.avatar ?? '')
      .filter(Boolean)
  }
}

export async function toggleConvHuddle({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  if (!convId) return

  const db = await getSession()
  const chRec = new RecordId('chat_channel', convId)
  const [rows] = await db
    .query<[Array<{ live_huddle_count?: number }>]>(surql`
      SELECT live_huddle_count FROM ${chRec} LIMIT 1
    `)
    .collect()
  const cur = Number(rows?.[0]?.live_huddle_count ?? 0)
  const next = cur > 0 ? cur - 1 : 1
  await db
    .query(surql`UPDATE ${chRec} SET live_huddle_count = ${next}`)
    .collect()
}

export async function markConvRead({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  if (!convId) return

  const db = await getSession()
  const uRec = new RecordId('user', user.id)
  const chRec = new RecordId('chat_channel', convId)
  await db
    .query(surql`
      DELETE read_state WHERE in = ${uRec} AND out = ${chRec};
      RELATE ${uRec}->read_state->${chRec} SET last_read_at = time::now();
    `)
    .collect()
}
