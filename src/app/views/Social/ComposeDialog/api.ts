import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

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
    typeof data.pollQuestion === 'string'
      ? data.pollQuestion.trim()
      : ''
  const pollOpts = [data.pollOpt1, data.pollOpt2, data.pollOpt3]
    .filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0
    )
    .map((label, idx) => ({
      id: `opt-${idx + 1}`,
      label: label.trim(),
      votes: 0
    }))

  const rawExtras = data.extraNotes
  let extraList: unknown[] = []
  if (Array.isArray(rawExtras)) {
    extraList = rawExtras
  } else if (typeof rawExtras === 'string') {
    extraList = [rawExtras]
  }
  const threadNotes = extraList
    .filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0
    )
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
      ${id}, ${CURRENT_USER_ID}, 'Just now', ${(rows?.[0]?.min_order ?? 1) - 1},
      0, 0, ${text || pollQuestion || photoAlt || 'New photo'},
      ${photosJson}, ${pollJson}, ${threadNotesJson}
    )
  `
}
