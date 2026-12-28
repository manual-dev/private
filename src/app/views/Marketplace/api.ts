import { sql } from '#database'
import type { ActionContext } from '../../../framework/jsx.ts'
import { FALLBACK_LISTING_IMAGE } from './queries.ts'
import { SAFE_PICKUP_SPOTS } from './meta.ts'
import type {
  ConditionGrade,
  FulfillmentType,
  ListingCategory,
  ListingMode,
  OfferRecord,
  QaNote
} from './types.ts'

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
