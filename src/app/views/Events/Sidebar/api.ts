import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { getSession, idStr, surql } from '#database'
import type { RecordId } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export interface SidebarEventsPrefs {
  showCard: boolean
  showCity: boolean
  anonQa: boolean
}

export interface SidebarEventItem {
  id: string
  title: string
  desc: string
  format: 'virtual' | 'physical' | 'hybrid'
  start: string
  durationMin: number
  city: string | null
  venue: string | null
  address: string | null
  platform: string | null
  streamUrl: string | null
}

const PREF_COOKIES = {
  showCard: 'ev_show_card',
  showCity: 'ev_show_city',
  anonQa: 'ev_anon_qa'
} as const

const COOKIE_MAX_AGE = 31536000

function readCookieValue(
  header: string,
  name: string
): string | null {
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) {
      continue
    }
    const key = part.slice(0, idx).trim()
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

export function readEventsPrefs(
  cookieHeader: string
): SidebarEventsPrefs {
  const showCard = readCookieValue(
    cookieHeader,
    PREF_COOKIES.showCard
  )
  const showCity = readCookieValue(
    cookieHeader,
    PREF_COOKIES.showCity
  )
  const anonQa = readCookieValue(cookieHeader, PREF_COOKIES.anonQa)
  return {
    showCard: showCard !== '0',
    showCity: showCity === '1',
    anonQa: anonQa !== '0'
  }
}

export function toggleEventsPref({ data }: ActionContext): Response {
  const { request } = getContext()
  const prefKey =
    typeof data.pref === 'string' ? data.pref.trim() : ''
  if (
    prefKey !== 'showCard' &&
    prefKey !== 'showCity' &&
    prefKey !== 'anonQa'
  ) {
    return new Response(null, {
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  const current = readEventsPrefs(request.headers.get('cookie') ?? '')
  const nextVal = !current[prefKey]
  const cookieName = PREF_COOKIES[prefKey]

  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${cookieName}=${nextVal ? '1' : '0'}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

export async function listSidebarEvents(): Promise<
  SidebarEventItem[]
> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          id: RecordId
          title: string
          description: string
          format: 'virtual' | 'physical' | 'hybrid'
          starts_at?: string | Date
          duration_min: number
          city?: string | null
          venue?: string | null
          platform?: string | null
        }>
      ]
    >(surql`
      SELECT
        id, title, description, format, starts_at, duration_min,
        city, venue, platform
      FROM event
      ORDER BY starts_at ASC
    `)
    .collect()
  return (rows ?? []).map((row) => ({
    id: idStr(row.id),
    title: row.title ?? '',
    desc: row.description ?? '',
    format: row.format ?? 'virtual',
    start: row.starts_at
      ? new Date(String(row.starts_at)).toISOString()
      : '',
    durationMin: Number(row.duration_min ?? 60),
    city: row.city ?? null,
    venue: row.venue ?? null,
    address: null,
    platform: row.platform ?? null,
    streamUrl: null
  }))
}
