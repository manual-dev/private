import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime } from '../../../lib/format.ts'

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

function isoDate(value: string | Date | undefined): string {
  if (!value) return ''
  const d = value instanceof Date ? value : new Date(String(value))
  return Number.isFinite(d.getTime()) ? d.toISOString() : ''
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
  const cleanId = idStr(id)
  if (!cleanId) return null

  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          name?: string
          location?: string
          response_time?: string
          completed?: number
          avatar?: string
          illustrated?: boolean
        }>
      ]
    >(surql`
      SELECT id, name, location, response_time, completed, avatar, illustrated
      FROM ${new RecordId('user', cleanId)}
      LIMIT 1
    `)
    .collect()

  const r = rows?.[0]
  if (!r) return null
  return {
    id: idStr(r.id),
    name: r.name ?? '',
    city: r.location ?? '',
    responseTime: r.response_time ?? '',
    completed: Number(r.completed ?? 0),
    avatar: r.avatar ?? '',
    illus: Boolean(r.illustrated)
  }
}

export async function getDetailListingById(
  id: string
): Promise<DetailListing | null> {
  const cleanId = idStr(id)
  if (!cleanId) return null

  const listingRec = new RecordId('marketplace_listing', cleanId)
  const db = await getSession()
  const [rows, qaRows] = await db
    .query<
      [
        Array<{
          id: RecordId
          title?: string
          mode?: string
          category?: string
          price_usd?: number
          original_price_usd?: number | null
          typical_low_usd?: number | null
          typical_high_usd?: number | null
          obo?: boolean
          condition?: string
          fulfillment?: string[]
          city?: string | null
          pickup_spot?: string | null
          seller?: RecordId
          posted_at?: string | Date
          year?: number | null
          usage_note?: string | null
          flaws?: string
          included?: string[]
          provenance?: string
          trade_for?: string | null
          license?: string | null
          checksum?: string | null
          images?: string[]
          description?: string
        }>,
        Array<{
          id: RecordId
          author?: RecordId
          author_name?: string
          question?: string
          answer?: string | null
          created_at?: string | Date
        }>
      ]
    >(surql`
      SELECT
        id, title, mode, category, price_usd, original_price_usd,
        typical_low_usd, typical_high_usd, obo, condition, fulfillment,
        city, pickup_spot, seller, posted_at, year, usage_note, flaws,
        included, provenance, trade_for, license, checksum, images, description
      FROM ${listingRec}
      LIMIT 1;
      SELECT id, author, author.name AS author_name, question, answer, created_at
      FROM marketplace_question
      WHERE listing = ${listingRec}
      ORDER BY created_at ASC;
    `)
    .collect()

  const row = rows?.[0]
  if (!row) return null
  const sellerId = idStr(row.seller)
  const qa: DetailQaNote[] = []
  for (const q of qaRows ?? []) {
    const qid = idStr(q.id)
    qa.push({
      id: qid,
      by: q.author_name ?? 'Member',
      text: q.question ?? '',
      time: formatRelativeTime(q.created_at),
      isSeller: idStr(q.author) === sellerId
    })
    if (q.answer) {
      qa.push({
        id: `${qid}-ans`,
        by: 'Seller',
        text: q.answer,
        time: formatRelativeTime(q.created_at),
        isSeller: true
      })
    }
  }

  return {
    id: idStr(row.id),
    title: row.title ?? '',
    mode: row.mode ?? 'sale',
    category: row.category ?? '',
    priceUsd: Number(row.price_usd ?? 0),
    originalPriceUsd:
      row.original_price_usd == null
        ? undefined
        : Number(row.original_price_usd),
    typicalLowUsd:
      row.typical_low_usd == null
        ? undefined
        : Number(row.typical_low_usd),
    typicalHighUsd:
      row.typical_high_usd == null
        ? undefined
        : Number(row.typical_high_usd),
    obo: Boolean(row.obo),
    condition: row.condition ?? '',
    fulfillment: Array.isArray(row.fulfillment)
      ? row.fulfillment
      : ['pickup'],
    city: row.city ?? undefined,
    pickupSpot: row.pickup_spot ?? undefined,
    sellerId,
    postedAt: isoDate(row.posted_at),
    year: row.year == null ? undefined : Number(row.year),
    usage: row.usage_note ?? undefined,
    flaws: row.flaws ?? '',
    included: Array.isArray(row.included) ? row.included : [],
    provenance: row.provenance ?? '',
    tradeFor: row.trade_for ?? undefined,
    license: row.license ?? undefined,
    checksum: row.checksum ?? undefined,
    images: Array.isArray(row.images) ? row.images : [],
    description: row.description ?? '',
    qa
  }
}

export async function toggleSavedListing({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(str(data.listingId))
  if (!listingId) return

  const db = await getSession()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)

  await db
    .query(surql`
      IF count(SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${listingRec}) > 0 {
        DELETE bookmarked WHERE in = ${meRec} AND out = ${listingRec};
      } ELSE {
        RELATE ${meRec}->bookmarked->${listingRec};
      };
    `)
    .collect()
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
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(str(data.listingId))
  if (!listingId) return

  const rawFul = str(data.fulfillment)
  const fulfillment =
    rawFul === 'digital' || rawFul === 'shipping' ? rawFul : 'pickup'

  const db = await getSession()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)

  await db
    .query(surql`
      IF count(SELECT id FROM marketplace_bag_item WHERE owner = ${meRec} AND listing = ${listingRec}) > 0 {
        DELETE marketplace_bag_item WHERE owner = ${meRec} AND listing = ${listingRec};
      } ELSE {
        CREATE marketplace_bag_item CONTENT {
          owner: ${meRec},
          listing: ${listingRec},
          fulfillment: ${fulfillment}
        };
      };
    `)
    .collect()
}

export async function askListingQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(str(data.listingId))
  const text = str(data.text).slice(0, 240)
  if (!listingId || !text) return

  const db = await getSession()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)

  await db
    .query(surql`
      CREATE marketplace_question CONTENT {
        listing: ${listingRec},
        author: ${meRec},
        question: ${text}
      }
    `)
    .collect()
}
