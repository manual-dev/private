import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const COMPARE_COOKIE = 'mk_compare'
const MAX_COMPARE = 3
const COOKIE_MAX_AGE = 31536000

export interface DetailSeller {
  id: string
  name: string
  city: string
  responseTime: string
  completed: number
  avatar: string
  illus: boolean
}

export interface DetailQaNote {
  id: string
  by: string
  text: string
  time: string
  isSeller?: boolean
}

export interface DetailListing {
  id: string
  title: string
  mode: string
  category: string
  priceUsd: number
  originalPriceUsd?: number
  typicalLowUsd?: number
  typicalHighUsd?: number
  obo?: boolean
  condition: string
  fulfillment: string[]
  city?: string
  pickupSpot?: string
  sellerId: string
  postedAt: string
  year?: number
  usage?: string
  flaws: string
  included: string[]
  provenance: string
  tradeFor?: string
  license?: string
  checksum?: string
  images: string[]
  description: string
  qa: DetailQaNote[]
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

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

function redirectWithCompare(
  request: Request,
  ids: string[]
): Response {
  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${COMPARE_COOKIE}=${encodeURIComponent(ids.join(','))}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

export async function getDetailSeller(
  id: string
): Promise<DetailSeller | null> {
  const [rows, err] = await sql<{
    id: string
    name: string
    city: string
    response_time: string
    completed: number
    avatar: string
    illus: number
  }>`
    SELECT id, name, city, response_time, completed, avatar, illustrated AS illus FROM users
    WHERE id = ${id}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  const r = rows[0]
  if (!r) return null
  return {
    id: r.id,
    name: r.name,
    city: r.city,
    responseTime: r.response_time,
    completed: Number(r.completed),
    avatar: r.avatar,
    illus: r.illus === 1
  }
}

export async function getDetailListingById(
  id: string
): Promise<DetailListing | null> {
  const [rows, err] = await sql<{
    id: string
    title: string
    mode: string
    category: string
    price_usd: number
    original_price_usd: number | null
    typical_low_usd: number | null
    typical_high_usd: number | null
    obo: number
    condition: string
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
  }>`
    SELECT * FROM marketplace_listings WHERE id = ${id} LIMIT 1
  `
  if (err) {
    throw err
  }
  const row = rows[0]
  if (!row) return null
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
    fulfillment: parseJson<string[]>(row.fulfillment_json, [
      'pickup'
    ]),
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
    qa: parseJson<DetailQaNote[]>(row.qa_json, [])
  }
}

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

export function toggleCompareListing({
  data
}: ActionContext): Response {
  const { request } = getContext()
  const listingId = str(data.listingId)
  if (!listingId) {
    return new Response(null, {
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  const current = readCompareIds(request.headers.get('cookie') ?? '')
  const next = current.includes(listingId)
    ? current.filter((id) => id !== listingId)
    : [...current, listingId].slice(-MAX_COMPARE)

  return redirectWithCompare(request, next)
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
  const fulfillment =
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

  let qa: DetailQaNote[] = []
  try {
    qa = JSON.parse(rows[0].qa_json) as DetailQaNote[]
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
