import { sql } from '#database'
import { listChannels } from '../queries.ts'
import type { ForumChannelMeta } from '../types.ts'

export interface PaletteThreadItem {
  id: string
  num: string
  title: string
  channelLabel: string
}

export async function getOverlaysData(): Promise<{
  channels: ForumChannelMeta[]
  threads: PaletteThreadItem[]
}> {
  const [channels, [rows, err]] = await Promise.all([
    listChannels(),
    sql<{ id: string; num: string; title: string; channel_label: string }>`
      SELECT t.id, t.num, t.title, c.label AS channel_label
      FROM forum_threads t
      JOIN forum_channels c ON c.id = t.channel_id
      ORDER BY t.pinned DESC, t.created_at DESC
    `
  ])

  if (err) throw err

  return {
    channels: channels.filter((c) => c.id !== 'all'),
    threads: rows.map((r) => ({
      id: r.id,
      num: r.num,
      title: r.title,
      channelLabel: r.channel_label
    }))
  }
}
