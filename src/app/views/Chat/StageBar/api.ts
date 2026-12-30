import { asRoot, rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function getStageBarConv(convId: string): Promise<{
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  catchupSummary: string | null
  liveHuddleCount: number
} | null> {
  const [row, err] = await surqlOne<{
    id: string
    kind?: string
    name: string
    topic?: string
    catchup_summary?: string | null
    live_huddle_count?: number
  }>`
    SELECT id, kind, name, topic, catchup_summary, live_huddle_count
    FROM type::record('chat_channel', ${convId})
  `
  if (err) {
    throw err
  }
  if (!row) {
    return null
  }
  return {
    id: rawId(row.id),
    kind: row.kind === 'dm' ? 'dm' : 'channel',
    name: row.name,
    topic: row.topic ?? '',
    catchupSummary: row.catchup_summary ?? null,
    liveHuddleCount: row.live_huddle_count ?? 0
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
      surql<{ text?: string; body?: string; pinned?: boolean; kind?: string }>`
        SELECT text, body, pinned, kind FROM chat_message
        WHERE channel = type::record('chat_channel', ${convId})
        ORDER BY sort_order ASC, created_at ASC
      `,
      surql<{ id: string; avatar?: string }>`
        SELECT id, avatar FROM user
        WHERE id IN [user:nina, user:claire, user:maya]
      `
    ])
  if (msgErr) {
    throw msgErr
  }
  if (memberErr) {
    throw memberErr
  }
  const avatarMap = new Map(
    memberRows.map((m) => [rawId(m.id), m.avatar ?? ''])
  )
  return {
    activeConv,
    pinnedTexts: msgRows
      .filter((m) => Boolean(m.pinned) || m.kind === 'decision')
      .map((m) => m.text ?? m.body ?? ''),
    messageTexts: msgRows.map((m) => m.text ?? m.body ?? ''),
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

  await asRoot(async () => {
    const [row] = await surqlOne<{ live_huddle_count?: number }>`
      SELECT live_huddle_count FROM type::record('chat_channel', ${convId})
    `
    const cur = row?.live_huddle_count ?? 0
    const next = cur > 0 ? cur - 1 : 1
    await surql`
      UPDATE type::record('chat_channel', ${convId})
      SET live_huddle_count = ${next}
    `
  })
}

export async function markConvRead({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  if (!convId) {
    return
  }

  await asRoot(
    () => surql`
      UPDATE type::record('chat_channel', ${convId})
      SET unread = 0, catchup_summary = NONE
    `
  )
}
