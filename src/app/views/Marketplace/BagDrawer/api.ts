import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

export { toggleBagListing } from '../Detail/api.ts'

export interface BagListingItem {
  id: string
  title: string
  mode: 'sale' | 'trade' | 'free' | 'digital' | 'iso'
  priceUsd: number
  fulfillment: 'pickup' | 'shipping' | 'digital'
}

export async function listBagListings(): Promise<BagListingItem[]> {
  const user = await getCurrentUser()
  if (!user) return []

  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id?: RecordId
          title?: string
          mode?: BagListingItem['mode']
          price_usd?: number
          fulfillment?: BagListingItem['fulfillment']
        }>
      ]
    >(surql`
      SELECT
        listing.id AS id,
        listing.title AS title,
        listing.mode AS mode,
        listing.price_usd AS price_usd,
        fulfillment
      FROM marketplace_bag_item
      WHERE owner = ${new RecordId('user', user.id)}
    `)
    .collect()

  return (rows ?? [])
    .filter((row) => Boolean(row.id))
    .map((row) => ({
      id: idStr(row.id),
      title: String(row.title ?? ''),
      mode: (row.mode ?? 'sale') as BagListingItem['mode'],
      priceUsd: Number(row.price_usd ?? 0),
      fulfillment: (row.fulfillment ?? 'pickup') as BagListingItem['fulfillment']
    }))
}
