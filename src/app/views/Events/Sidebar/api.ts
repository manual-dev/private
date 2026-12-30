import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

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
  const [rows, err] = await sql<{
    id: string
    title: string
    desc: string
    format: 'virtual' | 'physical' | 'hybrid'
    start_iso: string
    duration_min: number
    city: string | null
    venue: string | null
    address: string | null
    platform: string | null
    stream_url: string | null
  }>`
    SELECT
      id, title, desc, format, start_iso, duration_min,
      city, venue, address, platform, stream_url
    FROM events_items
    ORDER BY start_iso ASC
  `
  if (err) {
    throw err
  }
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    desc: row.desc,
    format: row.format,
    start: row.start_iso,
    durationMin: Number(row.duration_min),
    city: row.city,
    venue: row.venue,
    address: row.address,
    platform: row.platform,
    streamUrl: row.stream_url
  }))
}
