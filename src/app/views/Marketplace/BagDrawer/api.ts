import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

export async function toggleBagListing({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(
    typeof data.listingId === 'string' ? data.listingId.trim() : ''
  )
  if (!listingId) return

  const db = await getSession()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM marketplace_bag_item
      WHERE owner = ${meRec} AND listing = ${listingRec}
      LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`
        DELETE marketplace_bag_item WHERE owner = ${meRec} AND listing = ${listingRec}
      `)
      .collect()
    return
  }

  const rawFul =
    typeof data.fulfillment === 'string'
      ? data.fulfillment.trim()
      : ''
  const fulfillment =
    rawFul === 'digital' || rawFul === 'shipping' ? rawFul : 'pickup'

  await db
    .query(surql`
      CREATE marketplace_bag_item CONTENT {
        owner: ${meRec},
        listing: ${listingRec},
        fulfillment: ${fulfillment}
      }
    `)
    .collect()
}
