import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { RecordId, and, getOrm, idStr, toggleUserEdge } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'
import { formatRelativeTime, toMs } from '../../../lib/format.ts'
import type { DateLike } from '../../../lib/format.ts'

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

function isoDate(value: DateLike): string {
  const ms = toMs(value)
  return ms > 0 ? new Date(ms).toISOString() : ''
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

  const db = await getOrm()
  const [r] = await db
    .select(new RecordId('user', cleanId))
    .return((u) => ({
      id: u.id,
      name: u.name,
      location: u.location,
      response_time: u.response_time,
      completed: u.completed,
      avatar: u.avatar,
      illustrated: u.illustrated
    }))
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
  const db = await getOrm()
  const [[row], qaRows, users] = await db.batch(
    db.select(listingRec),
    db
      .select('marketplace_question')
      .where((q) => q.listing.eq(listingRec))
      .orderBy('created_at', 'ASC'),
    db.select('user').return((u) => ({ id: u.id, name: u.name }))
  )
  if (!row) return null
  const userNames = new Map(users.map((u) => [idStr(u.id), u.name]))
  const sellerId = idStr(row.seller)
  const qa: DetailQaNote[] = []
  for (const q of qaRows) {
    const qid = idStr(q.id)
    const authorId = idStr(q.author)
    qa.push({
      id: qid,
      by: userNames.get(authorId) ?? 'Member',
      text: q.question ?? '',
      time: formatRelativeTime(q.created_at),
      isSeller: authorId === sellerId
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

  await toggleUserEdge(
    'bookmarked',
    user.id,
    new RecordId('marketplace_listing', listingId)
  )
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

  const db = await getOrm()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)
  const existing = await db
    .select('marketplace_bag_item')
    .where((b) => and(b.owner.eq(meRec), b.listing.eq(listingRec)))
    .limit(1)
    .return((b) => ({ id: b.id }))

  if (existing.length > 0) {
    await db
      .delete('marketplace_bag_item')
      .where((b) => and(b.owner.eq(meRec), b.listing.eq(listingRec)))
  } else {
    await db.create('marketplace_bag_item').content({
      owner: meRec,
      listing: listingRec,
      fulfillment,
      created_at: new Date()
    })
  }
}

export async function askListingQuestion({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(str(data.listingId))
  const text = str(data.text).slice(0, 240)
  if (!listingId || !text) return

  const db = await getOrm()
  await db.create('marketplace_question').set({
    listing: new RecordId('marketplace_listing', listingId),
    author: new RecordId('user', user.id),
    question: text,
    created_at: new Date()
  })
}
