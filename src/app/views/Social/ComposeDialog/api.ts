import { surql } from '#database'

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

  const [rows] = await surql<{ sort_order?: number }>`
    SELECT sort_order FROM social_post
    WHERE is_arrival = false OR is_arrival = 0
    ORDER BY sort_order ASC
    LIMIT 1
  `
  const nextOrder = (rows?.[0]?.sort_order ?? 1) - 1
  const id = `p-${Date.now().toString(36)}`
  const photos = photoSrc
    ? [
        {
          src: photoSrc,
          alt: photoAlt || 'Uploaded photo',
          caption: photoAlt || ''
        }
      ]
    : null
  const poll =
    pollQuestion && pollOpts.length >= 2
      ? {
          question: pollQuestion,
          closesIn: '24h left',
          options: pollOpts
        }
      : null
  const notes = threadNotes.length > 0 ? threadNotes : null

  await surql`
    CREATE type::record('social_post', ${id}) CONTENT {
      author_id: ${CURRENT_USER_ID},
      author: type::record('user', ${CURRENT_USER_ID}),
      time_label: 'Just now',
      sort_order: ${nextOrder},
      is_arrival: false,
      pinned: false,
      text: ${text || pollQuestion || photoAlt || 'New photo'},
      body: ${text || pollQuestion || photoAlt || 'New photo'},
      likes: 0,
      reposts: 0,
      liked: false,
      reposted: false,
      saved: false,
      photos: ${photos},
      photos_json: ${photos ? JSON.stringify(photos) : null},
      poll: ${poll},
      poll_json: ${poll ? JSON.stringify(poll) : null},
      thread_notes: ${notes},
      thread_notes_json: ${notes ? JSON.stringify(notes) : null},
      created_at: time::unix(time::now())
    }
  `
}
