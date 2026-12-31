import { RecordId, and, getOrm, idStr } from '#db'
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
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('chat_channel', idStr(convId)))
    .return((c) => ({
      id: c.id,
      kind: c.kind,
      name: c.name,
      topic: c.topic,
      live_huddle_count: c.live_huddle_count
    }))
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
  const db = await getOrm()
  const [[convRow], msgRows, memberRows] = await db.batch(
    db.select(chRec).return((c) => ({
      id: c.id,
      kind: c.kind,
      name: c.name,
      live_huddle_count: c.live_huddle_count
    })),
    db
      .select('chat_message')
      .where((m) => m.channel.eq(chRec))
      .orderBy('sort_order', 'ASC')
      .orderBy('created_at', 'ASC')
      .return((m) => ({
        body: m.body,
        pinned: m.pinned,
        kind: m.kind
      })),
    db
      .select('user')
      .where((u) => u.online.eq(true))
      .orderBy('name', 'ASC')
      .limit(3)
      .return((u) => ({ avatar: u.avatar }))
  )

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
    pinnedTexts: msgRows
      .filter((m) => Boolean(m.pinned) || m.kind === 'decision')
      .map((m) => m.body ?? ''),
    messageTexts: msgRows.map((m) => m.body ?? ''),
    huddleAvatars: memberRows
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

  const db = await getOrm()
  const chRec = new RecordId('chat_channel', convId)
  const [row] = await db
    .select(chRec)
    .return((c) => ({ live_huddle_count: c.live_huddle_count }))
  const cur = Number(row?.live_huddle_count ?? 0)
  const next = cur > 0 ? cur - 1 : 1
  await db.update(chRec).set({ live_huddle_count: next })
}

export async function markConvRead({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  if (!convId) return

  const db = await getOrm()
  const uRec = new RecordId('user', user.id)
  const chRec = new RecordId('chat_channel', convId)
  await db
    .delete('read_state')
    .where((r) => and(r.in.eq(uRec), r.out.eq(chRec as never)))
  await db
    .relate('read_state', uRec, chRec)
    .set({ last_read_at: new Date() })
}
