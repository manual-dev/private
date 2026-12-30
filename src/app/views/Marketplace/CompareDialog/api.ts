import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const COMPARE_COOKIE = 'mk_compare'
const MAX_COMPARE = 3
const COOKIE_MAX_AGE = 31536000

export interface CompareListing {
  id: string
  title: string
  mode: string
  priceUsd: number
  condition: string
  city: string | null
  flaws: string
}

function readCompareIds(cookieHeader: string): string[] {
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

export async function listCompareListings(): Promise<
  CompareListing[]
> {
  const ids = readCompareIds(
    getContext().request.headers.get('cookie') ?? ''
  )
  if (ids.length === 0) return []

  const [rows, err] = await surql<{
    id: unknown
    title: string
    mode: string
    price_usd?: number
    price?: number
    condition: string
    city: string | null
    flaws: string
  }>`
    SELECT id, title, mode, price_usd, price, condition, city, flaws
    FROM marketplace_listing
    ORDER BY posted_at DESC
  `
  if (err) {
    throw err
  }
  const byId = new Map(rows.map((r) => [rawId(r.id), r]))
  const out: CompareListing[] = []
  for (const id of ids) {
    const r = byId.get(id)
    if (!r) continue
    out.push({
      id: rawId(r.id),
      title: r.title,
      mode: r.mode,
      priceUsd: Number(r.price_usd ?? r.price ?? 0),
      condition: r.condition,
      city: r.city,
      flaws: r.flaws ?? ''
    })
  }
  return out
}

export function toggleCompareListing({
  data
}: ActionContext): Response {
  const { request } = getContext()
  const listingId =
    typeof data.listingId === 'string' ? data.listingId.trim() : ''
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

export function clearCompareListings(): Response {
  const { request } = getContext()
  return redirectWithCompare(request, [])
}
