import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(
    typeof data.listingId === 'string' ? data.listingId.trim() : ''
  )
  if (!listingId) return

  const db = await getSession()
  const listingRec = new RecordId('marketplace_listing', listingId)
  const meRec = new RecordId('user', user.id)

  const [existing] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM bookmarked WHERE in = ${meRec} AND out = ${listingRec} LIMIT 1
    `)
    .collect()

  if (existing?.[0]) {
    await db
      .query(surql`DELETE bookmarked WHERE in = ${meRec} AND out = ${listingRec}`)
      .collect()
  } else {
    await db
      .query(surql`RELATE ${meRec}->bookmarked->${listingRec}`)
      .collect()
  }
}
