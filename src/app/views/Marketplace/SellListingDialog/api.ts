import { asRoot, recordId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

type ListingMode = 'sale' | 'trade' | 'free' | 'digital' | 'iso'
type ListingCategory =
  | 'keyboards'
  | 'audio'
  | 'cameras'
  | 'displays'
  | 'desk'
  | 'print'
  | 'software'
type ConditionGrade =
  'mint' | 'like-new' | 'good' | 'well-loved' | 'parts' | 'drm-free'
type FulfillmentType = 'pickup' | 'shipping' | 'digital'

const FALLBACK_LISTING_IMAGE =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82'

const SAFE_PICKUP_SPOTS: Record<string, string> = {
  'Tbilisi': 'Fabrika Courtyard Table, Marjanishvili',
  'London': 'Clerkenwell Green Bench, Farringdon',
  'New York': 'DUMBO Reading Loft, Brooklyn',
  'Berlin': 'Kreuzberg Project Space, Kottbusser Tor',
  'Lisbon': 'Príncipe Real Library Annex',
  'Tokyo': 'Shinjuku East Exit Plaza'
}

const VALID_MODES = new Set<ListingMode>([
  'sale',
  'trade',
  'free',
  'digital',
  'iso'
])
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

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function createListing({
  data
}: ActionContext): Promise<void> {
  const title = str(data.title).slice(0, 120)
  const flaws = str(data.flaws).slice(0, 180)
  if (!title || !flaws) {
    return
  }

  const rawMode = str(data.mode) as ListingMode
  const mode: ListingMode = VALID_MODES.has(rawMode)
    ? rawMode
    : 'sale'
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
  let fulfillment: FulfillmentType[] = ['pickup', 'shipping']
  if (rawFul === 'digital' || mode === 'digital') {
    fulfillment = ['digital']
  } else if (rawFul === 'pickup') {
    fulfillment = ['pickup']
  } else if (rawFul === 'shipping') {
    fulfillment = ['shipping']
  }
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

  const listingRec = recordId('marketplace_listing', id)
  const sellerRec = recordId('user', 'nina')
  await asRoot(() =>
    surql`
      CREATE ${listingRec} CONTENT {
        title: ${title},
        mode: ${mode},
        category: ${category},
        price_usd: ${priceUsd},
        price: ${priceUsd},
        obo: ${obo === 1},
        condition: ${condition},
        fulfillment: ${fulfillment},
        fulfillment_json: ${JSON.stringify(fulfillment)},
        city: ${city},
        pickup_spot: ${pickupSpot},
        seller: ${sellerRec},
        seller_id: 'nina',
        posted_at: ${new Date().toISOString()},
        flaws: ${flaws},
        included: ${included},
        included_json: ${JSON.stringify(included)},
        provenance: 'Listed directly by community member.',
        trade_for: ${tradeFor},
        images: ${[FALLBACK_LISTING_IMAGE]},
        images_json: ${JSON.stringify([FALLBACK_LISTING_IMAGE])},
        description: ${desc},
        qa: [],
        qa_json: '[]'
      }
    `
  )
}
