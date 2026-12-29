import { sql } from '#database'

export interface PaletteThreadItem {
  id: string
  num: string
  title: string
  channelLabel: string
}

export async function listPaletteThreads(): Promise<PaletteThreadItem[]> {
  const [rows, err] = await sql<{
    id: string
    num: string
    title: string
    channel_label: string
  }>`
    SELECT t.id, t.num, t.title, c.label AS channel_label
    FROM forum_threads t
    JOIN forum_channels c ON c.id = t.channel_id
    ORDER BY t.pinned DESC, t.created_at DESC
  `

  if (err) {
    throw err
  }

  return rows.map((r) => ({
    id: r.id,
    num: r.num,
    title: r.title,
    channelLabel: r.channel_label
  }))
}
