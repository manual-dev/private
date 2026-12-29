import { sql } from '#database'

export interface PaletteWikiPage {
  id: string
  title: string
  folder: string
  status: string
}

export async function listPaletteWikiPages(): Promise<PaletteWikiPage[]> {
  const [rows, err] = await sql<PaletteWikiPage>`
    SELECT id, title, folder, status FROM wiki_pages ORDER BY title ASC
  `
  if (err) {
    throw err
  }
  return rows
}
