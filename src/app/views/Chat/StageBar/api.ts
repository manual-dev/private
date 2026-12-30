import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getStageBarConv(convId: string): Promise<{
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  catchupSummary: string | null
  liveHuddleCount: number
} | null> {
  const [rows, err] = await sql<{
    id: string
    kind: 'channel' | 'dm'
    name: string
    topic: string
    catchup_summary: string | null
    live_huddle_count: number
  }>`
    SELECT id, kind, name, topic, catchup_summary, live_huddle_count
    FROM chat_conversations
    WHERE id = ${convId}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) {
    return null
  }
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    topic: row.topic,
    catchupSummary: row.catchup_summary,
    liveHuddleCount: row.live_huddle_count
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
  const [activeConv, [msgRows, msgErr], [memberRows, memberErr]] =
    await Promise.all([
      getStageBarConv(convId),
      sql<{ text: string; pinned: number; kind: string }>`
        SELECT text, pinned, kind FROM chat_messages
        WHERE conv_id = ${convId}
        ORDER BY sort_order ASC
      `,
      sql<{ id: string; avatar: string }>`
        SELECT id, avatar FROM users WHERE id IN ('nina', 'claire', 'maya')
      `
    ])
  if (msgErr) {
    throw msgErr
  }
  if (memberErr) {
    throw memberErr
  }
  const avatarMap = new Map(memberRows.map((m) => [m.id, m.avatar]))
  return {
    activeConv,
    pinnedTexts: msgRows
      .filter((m) => m.pinned === 1 || m.kind === 'decision')
      .map((m) => m.text),
    messageTexts: msgRows.map((m) => m.text),
    huddleAvatars: ['nina', 'claire', 'maya']
      .map((id) => avatarMap.get(id))
      .filter((v): v is string => Boolean(v))
  }
}

export async function toggleConvHuddle({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  if (!convId) {
    return
  }

  await sql`
    UPDATE chat_conversations
    SET live_huddle_count = CASE WHEN live_huddle_count > 0 THEN live_huddle_count - 1 ELSE 1 END
    WHERE id = ${convId}
  `
}

export async function markConvRead({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  if (!convId) {
    return
  }

  await sql`
    UPDATE chat_conversations
    SET unread = 0, catchup_summary = NULL
    WHERE id = ${convId}
  `
}
