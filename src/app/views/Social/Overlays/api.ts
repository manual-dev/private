import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import { SOCIAL_CURRENT_USER_ID } from '../api.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

const COOKIE_MAX_AGE = 31536000

function safeUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    return null
  }
  return null
}

function redirectWithCookie(
  request: Request,
  name: string,
  value: string
): Response {
  return new Response(null, {
    status: 303,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

export async function createSocialModalPost({
  data
}: ActionContext): Promise<void> {
  const text = typeof data.text === 'string' ? data.text.trim() : ''
  const photoSrcRaw =
    typeof data.photoSrc === 'string' ? data.photoSrc.trim() : ''
  const photoAlt =
    typeof data.photoAlt === 'string' ? data.photoAlt.trim() : ''
  const photoSrc = photoSrcRaw ? safeUrl(photoSrcRaw) : null

  const pollQuestion =
    typeof data.pollQuestion === 'string' ? data.pollQuestion.trim() : ''
  const pollOpts = [data.pollOpt1, data.pollOpt2, data.pollOpt3]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((label, idx) => ({
      id: `opt-${idx + 1}`,
      label: label.trim(),
      votes: 0
    }))

  const rawExtras = data.extraNotes
  const extraList = Array.isArray(rawExtras)
    ? rawExtras
    : typeof rawExtras === 'string'
      ? [rawExtras]
      : []
  const threadNotes = extraList
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((noteText, idx) => ({
      id: `tn-${Date.now().toString(36)}-${idx}`,
      time: 'Just now',
      text: noteText.trim()
    }))

  if (!text && !photoSrc && !(pollQuestion && pollOpts.length >= 2)) {
    return
  }

  const [rows] = await sql<{ min_order: number }>`
    SELECT COALESCE(MIN(sort_order), 1) AS min_order
    FROM social_posts
    WHERE is_arrival = 0
  `
  const id = `p-${Date.now().toString(36)}`
  const photosJson = photoSrc
    ? JSON.stringify([
        {
          src: photoSrc,
          alt: photoAlt || 'Uploaded photo',
          caption: photoAlt || ''
        }
      ])
    : null
  const pollJson =
    pollQuestion && pollOpts.length >= 2
      ? JSON.stringify({
          question: pollQuestion,
          closesIn: '24h left',
          options: pollOpts
        })
      : null
  const threadNotesJson =
    threadNotes.length > 0 ? JSON.stringify(threadNotes) : null

  await sql`
    INSERT INTO social_posts (
      id, author_id, time_label, sort_order, is_arrival, pinned, text,
      photos_json, poll_json, thread_notes_json
    ) VALUES (
      ${id}, ${SOCIAL_CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.min_order ?? 1) - 1},
      0, 0, ${text || pollQuestion || photoAlt || 'New photo'},
      ${photosJson}, ${pollJson}, ${threadNotesJson}
    )
  `
}

export function toggleSocialDensity(): Response {
  const { request } = getContext()
  const cookieHeader = request.headers.get('cookie') ?? ''
  const current = cookieHeader
    ? new Bun.CookieMap(cookieHeader).get('social_density')
    : null
  const next = current === 'compact' ? 'comfortable' : 'compact'
  return redirectWithCookie(request, 'social_density', next)
}

export function revealSocialArrivals(): Response {
  const { request } = getContext()
  return redirectWithCookie(request, 'social_arrivals', '1')
}
