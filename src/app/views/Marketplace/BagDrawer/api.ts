import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface BagListingItem {
  id: string
  title: string
  mode: 'sale' | 'trade' | 'free' | 'digital' | 'iso'
  priceUsd: number
  fulfillment: 'pickup' | 'shipping' | 'digital'
}

export async function listBagListings(): Promise<BagListingItem[]> {
  const [rows, err] = await sql<{
    id: string
    title: string
    mode: BagListingItem['mode']
    price_usd: number
    fulfillment: BagListingItem['fulfillment']
  }>`
    SELECT l.id, l.title, l.mode, l.price_usd, b.fulfillment
    FROM marketplace_bag b
    JOIN marketplace_listings l ON l.id = b.listing_id
  `
  if (err) {
    throw err
  }
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    mode: row.mode,
    priceUsd: Number(row.price_usd),
    fulfillment: row.fulfillment
  }))
}

export async function toggleBagListing({
  data
}: ActionContext): Promise<void> {
  const listingId =
    typeof data.listingId === 'string' ? data.listingId.trim() : ''
  if (!listingId) {
    return
  }

  const [rows] = await sql<{ listing_id: string }>`
    SELECT listing_id FROM marketplace_bag WHERE listing_id = ${listingId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM marketplace_bag WHERE listing_id = ${listingId}`
    return
  }
  const rawFul =
    typeof data.fulfillment === 'string'
      ? data.fulfillment.trim()
      : ''
  const fulfillment =
    rawFul === 'digital' || rawFul === 'shipping' ? rawFul : 'pickup'
  await sql`
    INSERT INTO marketplace_bag (listing_id, fulfillment) VALUES (${listingId}, ${fulfillment})
  `
}
