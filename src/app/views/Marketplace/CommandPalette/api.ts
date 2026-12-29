import { sql } from '#database'

export interface PaletteListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  city: string | null
  flaws: string
}

export async function listPaletteListings(): Promise<PaletteListing[]> {
  const [rows, err] = await sql<{
    id: string
    title: string
    mode: string
    category: string
    price_usd: number
    city: string | null
    flaws: string
  }>`
    SELECT id, title, mode, category, price_usd, city, flaws
    FROM marketplace_listings
    ORDER BY posted_at DESC
  `
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    mode: r.mode,
    category: r.category,
    priceUsd: Number(r.price_usd),
    city: r.city,
    flaws: r.flaws
  }))
}
