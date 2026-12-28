import { sql } from '#database'

import type {
  BagItem,
  ConditionGrade,
  FulfillmentType,
  Listing,
  ListingCategory,
  ListingMode,
  OfferRecord,
  QaNote,
  Seller
} from './types.ts'

export const FALLBACK_LISTING_IMAGE =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'

interface SellerRow {
  id: string
  name: string
  handle: string
  role: string
  city: string
  response_time: string
  completed: number
  mutual: number
  verified: number
  avatar: string
  illus: number
  bio: string
}

interface ListingRow {
  id: string
  title: string
  mode: ListingMode
  category: ListingCategory
  price_usd: number
  original_price_usd: number | null
  typical_low_usd: number | null
  typical_high_usd: number | null
  obo: number
  condition: ConditionGrade
  fulfillment_json: string
  city: string | null
  pickup_spot: string | null
  seller_id: string
  posted_at: string
  year: number | null
  usage_note: string | null
  flaws: string
  included_json: string
  provenance: string
  trade_for: string | null
  license: string | null
  checksum: string | null
  images_json: string
  description: string
  qa_json: string
}

interface OfferRow {
  id: string
  listing_id: string
  kind: OfferRecord['kind']
  amount_usd: number | null
  text: string
  created_at: string
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function mapSeller(row: SellerRow): Seller {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role,
    city: row.city,
    responseTime: row.response_time,
    completed: Number(row.completed),
    mutual: Number(row.mutual),
    verified: row.verified === 1,
    avatar: row.avatar,
    illus: row.illus === 1,
    bio: row.bio
  }
}

function mapListing(row: ListingRow): Listing {
  return {
    id: row.id,
    title: row.title,
    mode: row.mode,
    category: row.category,
    priceUsd: Number(row.price_usd),
    originalPriceUsd: row.original_price_usd ?? undefined,
    typicalLowUsd: row.typical_low_usd ?? undefined,
    typicalHighUsd: row.typical_high_usd ?? undefined,
    obo: row.obo === 1,
    condition: row.condition,
    fulfillment: parseJson<FulfillmentType[]>(row.fulfillment_json, ['pickup']),
    city: row.city ?? undefined,
    pickupSpot: row.pickup_spot ?? undefined,
    sellerId: row.seller_id,
    postedAt: row.posted_at,
    year: row.year ?? undefined,
    usage: row.usage_note ?? undefined,
    flaws: row.flaws,
    included: parseJson<string[]>(row.included_json, []),
    provenance: row.provenance,
    tradeFor: row.trade_for ?? undefined,
    license: row.license ?? undefined,
    checksum: row.checksum ?? undefined,
    images: parseJson<string[]>(row.images_json, []),
    description: row.description,
    qa: parseJson<QaNote[]>(row.qa_json, [])
  }
}

export async function listMarketplaceSellers(): Promise<
  Record<string, Seller>
> {
  const [rows, err] = await sql<SellerRow>`SELECT * FROM marketplace_sellers`
  if (err) throw err
  const out: Record<string, Seller> = {}
  for (const row of rows) {
    out[row.id] = mapSeller(row)
  }
  return out
}

export async function listMarketplaceListings(): Promise<Listing[]> {
  const [rows, err] = await sql<ListingRow>`
    SELECT * FROM marketplace_listings ORDER BY posted_at DESC
  `
  if (err) throw err
  return rows.map(mapListing)
}

export async function getMarketplaceListingById(
  id: string
): Promise<Listing | null> {
  const [rows, err] = await sql<ListingRow>`
    SELECT * FROM marketplace_listings WHERE id = ${id} LIMIT 1
  `
  if (err) throw err
  return rows[0] ? mapListing(rows[0]) : null
}

export async function listSavedListingIds(): Promise<string[]> {
  const [rows, err] = await sql<{ listing_id: string }>`
    SELECT listing_id FROM marketplace_saved
  `
  if (err) throw err
  return rows.map((r) => r.listing_id)
}

export async function listMarketplaceBag(): Promise<BagItem[]> {
  const [rows, err] = await sql<{
    listing_id: string
    fulfillment: FulfillmentType
  }>`SELECT listing_id, fulfillment FROM marketplace_bag`
  if (err) throw err
  return rows.map((r) => ({
    listingId: r.listing_id,
    fulfillment: r.fulfillment
  }))
}

export async function listMarketplaceOffers(): Promise<OfferRecord[]> {
  const [rows, err] = await sql<OfferRow>`
    SELECT id, listing_id, kind, amount_usd, text, created_at
    FROM marketplace_offers
    ORDER BY created_at DESC
  `
  if (err) throw err
  return rows.map((r) => ({
    id: r.id,
    listingId: r.listing_id,
    kind: r.kind,
    amountUsd: r.amount_usd ?? undefined,
    text: r.text,
    createdAt: r.created_at
  }))
}
