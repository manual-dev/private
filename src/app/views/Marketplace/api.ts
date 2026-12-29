import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import { SAFE_PICKUP_SPOTS } from './meta.ts'

import type { ActionContext } from '../../../framework/jsx.ts'
import type {
  BagItem,
  ConditionGrade,
  FulfillmentType,
  Listing,
  ListingCategory,
  ListingMode,
  OfferRecord,
  QaNote,
  Seller,
  SortMode
} from './types.ts'

export const FALLBACK_LISTING_IMAGE =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'

const COMPARE_COOKIE = 'mk_compare'
const MAX_COMPARE = 3
const COOKIE_MAX_AGE = 31536000

export function readCompareIds(cookieHeader: string): string[] {
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    if (part.slice(0, idx).trim() === COMPARE_COOKIE) {
      const raw = decodeURIComponent(part.slice(idx + 1).trim())
      return raw
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
        .slice(0, MAX_COMPARE)
    }
  }
  return []
}

function redirectWithCompare(request: Request, ids: string[]): Response {
  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${COMPARE_COOKIE}=${encodeURIComponent(ids.join(','))}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

export function toggleCompareListing({ data }: ActionContext): Response {
  const { request } = getContext()
  const listingId = str(data.listingId)
  if (!listingId) {
    return new Response(null, { status: constants.HTTP_STATUS_BAD_REQUEST })
  }

  const current = readCompareIds(request.headers.get('cookie') ?? '')
  const next = current.includes(listingId)
    ? current.filter((id) => id !== listingId)
    : [...current, listingId].slice(-MAX_COMPARE)

  return redirectWithCompare(request, next)
}

export function clearCompareListings(): Response {
  const { request } = getContext()
  return redirectWithCompare(request, [])
}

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
  if (err) {
    throw err
  }
  const out: Record<string, Seller> = {}
  for (const row of rows) {
    out[row.id] = mapSeller(row)
  }
  return out
}

export async function listMarketplaceListings(
  sort: SortMode = 'newest'
): Promise<Listing[]> {
  const [rows, err] = await (
    sort === 'price-asc'
      ? sql<ListingRow>`
          SELECT * FROM marketplace_listings ORDER BY price_usd ASC, posted_at DESC
        `
      : sort === 'price-desc'
        ? sql<ListingRow>`
            SELECT * FROM marketplace_listings ORDER BY price_usd DESC, posted_at DESC
          `
        : sort === 'value'
          ? sql<ListingRow>`
              SELECT * FROM marketplace_listings
              ORDER BY
                CASE
                  WHEN mode IN ('free', 'trade', 'iso')
                    OR typical_low_usd IS NULL
                    OR typical_high_usd IS NULL
                    OR typical_high_usd <= typical_low_usd
                  THEN 0
                  WHEN price_usd < typical_low_usd THEN 2
                  WHEN price_usd <= typical_high_usd THEN 1
                  ELSE 0
                END DESC,
                posted_at DESC
            `
          : sql<ListingRow>`
              SELECT * FROM marketplace_listings ORDER BY posted_at DESC
            `
  )
  if (err) {
    throw err
  }
  return rows.map(mapListing)
}

export async function getMarketplaceListingById(
  id: string
): Promise<Listing | null> {
  const [rows, err] = await sql<ListingRow>`
    SELECT * FROM marketplace_listings WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  return rows[0] ? mapListing(rows[0]) : null
}

export async function listSavedListingIds(): Promise<string[]> {
  const [rows, err] = await sql<{ listing_id: string }>`
    SELECT listing_id FROM marketplace_saved
  `
  if (err) {
    throw err
  }
  return rows.map((r) => r.listing_id)
}

export async function listMarketplaceBag(): Promise<BagItem[]> {
  const [rows, err] = await sql<{
    listing_id: string
    fulfillment: FulfillmentType
  }>`SELECT listing_id, fulfillment FROM marketplace_bag`
  if (err) {
    throw err
  }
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
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: r.id,
    listingId: r.listing_id,
    kind: r.kind,
    amountUsd: r.amount_usd ?? undefined,
    text: r.text,
    createdAt: r.created_at
  }))
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

const VALID_MODES = new Set<ListingMode>(['sale', 'trade', 'free', 'digital', 'iso'])
const VALID_CATEGORIES = new Set<ListingCategory>([
  'keyboards',
  'audio',
  'cameras',
  'displays',
  'desk',
  'print',
  'software'
])
const VALID_CONDITIONS = new Set<ConditionGrade>([
  'mint',
  'like-new',
  'good',
  'well-loved',
  'parts',
  'drm-free'
])

export async function toggleSavedListing({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  if (!listingId) return

  const [rows] = await sql<{ listing_id: string }>`
    SELECT listing_id FROM marketplace_saved WHERE listing_id = ${listingId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM marketplace_saved WHERE listing_id = ${listingId}`
    return
  }
  await sql`INSERT INTO marketplace_saved (listing_id) VALUES (${listingId})`
}

export async function toggleBagListing({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  if (!listingId) return

  const [rows] = await sql<{ listing_id: string }>`
    SELECT listing_id FROM marketplace_bag WHERE listing_id = ${listingId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM marketplace_bag WHERE listing_id = ${listingId}`
    return
  }
  const rawFul = str(data.fulfillment)
  const fulfillment: FulfillmentType =
    rawFul === 'digital' || rawFul === 'shipping' ? rawFul : 'pickup'
  await sql`
    INSERT INTO marketplace_bag (listing_id, fulfillment) VALUES (${listingId}, ${fulfillment})
  `
}

export async function askListingQuestion({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  const text = str(data.text).slice(0, 240)
  if (!listingId || !text) return

  const [rows, err] = await sql<{ qa_json: string }>`
    SELECT qa_json FROM marketplace_listings WHERE id = ${listingId} LIMIT 1
  `
  if (err || !rows[0]) return

  let qa: QaNote[] = []
  try {
    qa = JSON.parse(rows[0].qa_json) as QaNote[]
  } catch {
    qa = []
  }

  qa.push({
    id: `qa-${Date.now()}`,
    by: 'Nina Alvarez',
    text,
    time: 'Just now'
  })

  await sql`
    UPDATE marketplace_listings SET qa_json = ${JSON.stringify(qa)} WHERE id = ${listingId}
  `
}

export async function createListing({ data }: ActionContext): Promise<void> {
  const title = str(data.title).slice(0, 120)
  const flaws = str(data.flaws).slice(0, 180)
  if (!title || !flaws) return

  const rawMode = str(data.mode) as ListingMode
  const mode: ListingMode = VALID_MODES.has(rawMode) ? rawMode : 'sale'
  const rawCategory = str(data.category) as ListingCategory
  const category: ListingCategory = VALID_CATEGORIES.has(rawCategory)
    ? rawCategory
    : 'desk'
  const rawCond = str(data.condition) as ConditionGrade
  const condition: ConditionGrade = VALID_CONDITIONS.has(rawCond)
    ? rawCond
    : 'good'
  const priceUsd =
    mode === 'free' || mode === 'trade'
      ? 0
      : Math.max(0, Math.min(50000, Number(data.price ?? 0) || 0))
  const rawFul = str(data.fulfillment)
  const fulfillment: FulfillmentType[] =
    rawFul === 'digital' || mode === 'digital'
      ? ['digital']
      : rawFul === 'pickup'
        ? ['pickup']
        : rawFul === 'shipping'
          ? ['shipping']
          : ['pickup', 'shipping']
  const city = mode === 'digital' ? null : str(data.city) || 'Tbilisi'
  const pickupSpot = city ? (SAFE_PICKUP_SPOTS[city] ?? null) : null
  const tradeFor = str(data.tradeFor).slice(0, 140) || null
  const included = str(data.included)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const desc = str(data.desc).slice(0, 600) || flaws
  const obo = data.obo === 'true' || data.obo === 'on' ? 1 : 0
  const id = `${mode === 'iso' ? 'iso' : 'mk'}-${Date.now()}`

  await sql`
    INSERT INTO marketplace_listings (
      id, title, mode, category, price_usd, obo, condition, fulfillment_json,
      city, pickup_spot, seller_id, posted_at, flaws, included_json, provenance,
      trade_for, images_json, description, qa_json
    ) VALUES (
      ${id}, ${title}, ${mode}, ${category}, ${priceUsd}, ${obo}, ${condition},
      ${JSON.stringify(fulfillment)}, ${city}, ${pickupSpot}, 'nina',
      ${new Date().toISOString()}, ${flaws}, ${JSON.stringify(included)},
      'Listed directly by community member.', ${tradeFor},
      ${JSON.stringify([FALLBACK_LISTING_IMAGE])}, ${desc}, '[]'
    )
  `
}

export async function submitMarketplaceOffer({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  const text = str(data.text).slice(0, 400)
  if (!listingId || !text) return

  const rawKind = str(data.kind)
  const kind: OfferRecord['kind'] =
    rawKind === 'offer' ||
    rawKind === 'trade' ||
    rawKind === 'iso-reply'
      ? rawKind
      : 'message'
  const amount = Number(data.amountUsd ?? 0)
  const amountUsd = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : null
  const id = `off-${Date.now()}`

  await sql`
    INSERT INTO marketplace_offers (id, listing_id, kind, amount_usd, text, created_at)
    VALUES (${id}, ${listingId}, ${kind}, ${amountUsd}, ${text}, ${new Date().toISOString()})
  `
}
