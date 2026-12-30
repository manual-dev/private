import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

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
  const [r, err] = await surqlOne<Record<string, unknown>>`
    SELECT id, name, city, response_time, completed, avatar, illustrated
    FROM ${recordId('user', id)}
    LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!r) return null
  return {
    id: rawId(r.id),
    name: String(r.name ?? ''),
    city: String(r.city ?? ''),
    responseTime: String(r.response_time ?? ''),
    completed: Number(r.completed ?? 0),
    avatar: String(r.avatar ?? ''),
    illus: r.illustrated === true || Number(r.illustrated) === 1
  }
}

export async function getDetailListingById(
  id: string
): Promise<DetailListing | null> {
  const [row, err] = await surqlOne<Record<string, unknown>>`
    SELECT * FROM ${recordId('marketplace_listing', id)} LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!row) return null
  return {
    id: rawId(row.id),
    title: String(row.title ?? ''),
    mode: String(row.mode ?? 'sale'),
    category: String(row.category ?? ''),
    priceUsd: Number(row.price_usd ?? row.price ?? 0),
    originalPriceUsd:
      row.original_price_usd == null ? undefined : Number(row.original_price_usd),
    typicalLowUsd:
      row.typical_low_usd == null ? undefined : Number(row.typical_low_usd),
    typicalHighUsd:
      row.typical_high_usd == null ? undefined : Number(row.typical_high_usd),
    obo: row.obo === true || Number(row.obo) === 1,
    condition: String(row.condition ?? ''),
    fulfillment: Array.isArray(row.fulfillment)
      ? (row.fulfillment as string[])
      : parseJson<string[]>(String(row.fulfillment_json ?? '[]'), [
          'pickup'
        ]),
    city: row.city == null ? undefined : String(row.city),
    pickupSpot: row.pickup_spot == null ? undefined : String(row.pickup_spot),
    sellerId: rawId(row.seller ?? row.seller_id),
    postedAt: String(row.posted_at ?? ''),
    year: row.year == null ? undefined : Number(row.year),
    usage: row.usage_note == null ? undefined : String(row.usage_note),
    flaws: String(row.flaws ?? ''),
    included: Array.isArray(row.included)
      ? (row.included as string[])
      : parseJson<string[]>(String(row.included_json ?? '[]'), []),
    provenance: String(row.provenance ?? ''),
    tradeFor: row.trade_for == null ? undefined : String(row.trade_for),
    license: row.license == null ? undefined : String(row.license),
    checksum: row.checksum == null ? undefined : String(row.checksum),
    images: Array.isArray(row.images)
      ? (row.images as string[])
      : parseJson<string[]>(String(row.images_json ?? '[]'), []),
    description: String(row.description ?? ''),
    qa: Array.isArray(row.qa)
      ? (row.qa as DetailQaNote[])
      : parseJson<DetailQaNote[]>(String(row.qa_json ?? '[]'), [])
  }
}

export async function toggleSavedListing({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  if (!listingId) return

  const listingRec = recordId('marketplace_listing', listingId)
  const meRec = recordId('user', 'devon')
  await asRoot(async () => {
    const [existing] = await surqlOne<{ id: unknown }>`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${listingRec} LIMIT 1
    `
    if (existing) {
      await surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${listingRec}`
      return
    }
    await surql`RELATE ${meRec}->bookmarked->${listingRec}`
  })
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
    const rawFul = str(data.fulfillment)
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

export async function askListingQuestion({
  data
}: ActionContext): Promise<void> {
  const listingId = str(data.listingId)
  const text = str(data.text).slice(0, 240)
  if (!listingId || !text) return

  const listingRec = recordId('marketplace_listing', listingId)
  const [row, err] = await surqlOne<{ qa?: DetailQaNote[]; qa_json?: string }>`
    SELECT qa, qa_json FROM ${listingRec} LIMIT 1
  `
  if (err || !row) return

  const qa = Array.isArray(row.qa)
    ? [...row.qa]
    : parseJson<DetailQaNote[]>(row.qa_json ?? '[]', [])

  qa.push({
    id: `qa-${Date.now()}`,
    by: 'Nina Alvarez',
    text,
    time: 'Just now'
  })

  await asRoot(() =>
    surql`UPDATE ${listingRec} SET qa = ${qa}, qa_json = ${JSON.stringify(qa)}`
  )
}
