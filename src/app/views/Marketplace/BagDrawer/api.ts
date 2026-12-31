import { RecordId, getOrm, idStr } from '#db'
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

  const db = await getOrm()
  const [bagRows, listings] = await db.batch(
    db
      .select('marketplace_bag_item')
      .where((b) => b.owner.eq(new RecordId('user', user.id)))
      .return((b) => ({
        listing: b.listing,
        fulfillment: b.fulfillment
      })),
    db.select('marketplace_listing').return((l) => ({
      id: l.id,
      title: l.title,
      mode: l.mode,
      price_usd: l.price_usd
    }))
  )
  const byId = new Map(listings.map((l) => [idStr(l.id), l]))

  const out: BagListingItem[] = []
  for (const row of bagRows) {
    const id = idStr(row.listing)
    const listing = byId.get(id)
    if (!listing) continue
    out.push({
      id,
      title: String(listing.title ?? ''),
      mode: (listing.mode ?? 'sale') as BagListingItem['mode'],
      priceUsd: Number(listing.price_usd ?? 0),
      fulfillment: (row.fulfillment ??
        'pickup') as BagListingItem['fulfillment']
    })
  }
  return out
}
