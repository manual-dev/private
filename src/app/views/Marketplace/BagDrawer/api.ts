import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface BagListingItem {
  id: string
  title: string
  mode: 'sale' | 'trade' | 'free' | 'digital' | 'iso'
  priceUsd: number
  fulfillment: 'pickup' | 'shipping' | 'digital'
}

export async function listBagListings(): Promise<BagListingItem[]> {
  const [rows, err] = await asRoot(() =>
    surql<{
      listing: {
        id: unknown
        title?: string
        mode?: BagListingItem['mode']
        price_usd?: number
        price?: number
      }
      fulfillment?: BagListingItem['fulfillment']
    }>`
      SELECT listing.*, fulfillment FROM marketplace_bag_item FETCH listing
    `
  )
  if (err) {
    throw err
  }
  return rows
    .filter((row) => row.listing && typeof row.listing === 'object')
    .map((row) => ({
      id: rawId(row.listing.id),
      title: String(row.listing.title ?? ''),
      mode: (row.listing.mode ?? 'sale') as BagListingItem['mode'],
      priceUsd: Number(row.listing.price_usd ?? row.listing.price ?? 0),
      fulfillment: (row.fulfillment ?? 'pickup') as BagListingItem['fulfillment']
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

  const listingRec = recordId('marketplace_listing', listingId)
  const meRec = recordId('user', 'devon')
  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: unknown }>`
      SELECT id FROM marketplace_bag_item WHERE owner = ${meRec} AND listing = ${listingRec} LIMIT 1
    `
    if (existing) {
      await surql`DELETE marketplace_bag_item WHERE owner = ${meRec} AND listing = ${listingRec}`
      return
    }
    const rawFul =
      typeof data.fulfillment === 'string'
        ? data.fulfillment.trim()
        : ''
    const fulfillment =
      rawFul === 'digital' || rawFul === 'shipping' ? rawFul : 'pickup'
    await surql`
      CREATE marketplace_bag_item CONTENT {
        owner: ${meRec},
        listing: ${listingRec},
        listing_id: ${listingId},
        fulfillment: ${fulfillment}
      }
    `
  })
}
