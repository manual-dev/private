import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { asRoot, rawId, recordId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const COMPARE_COOKIE = 'mk_compare'
const MAX_COMPARE = 3
const COOKIE_MAX_AGE = 31536000

export interface SavedOffer {
  id: string
  listingId: string
  kind: string
  amountUsd?: number
  text: string
  createdAt: string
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

export async function listSavedOffers(): Promise<SavedOffer[]> {
  const [rows, err] = await asRoot(() =>
    surql<Record<string, unknown>>`
      SELECT id, out, kind, amount_usd, amount, text, message, created_at
      FROM offered
      ORDER BY created_at DESC
    `
  )
  if (err) {
    throw err
  }
  return rows.map((r) => ({
    id: rawId(r.id),
    listingId: rawId(r.out),
    kind: String(r.kind ?? 'offer'),
    amountUsd:
      r.amount_usd != null
        ? Number(r.amount_usd)
        : r.amount != null
          ? Number(r.amount)
          : undefined,
    text: String(r.text ?? r.message ?? ''),
    createdAt: String(r.created_at ?? '')
  }))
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

export async function toggleSavedListing({
  data
}: ActionContext): Promise<void> {
  const listingId =
    typeof data.listingId === 'string' ? data.listingId.trim() : ''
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
