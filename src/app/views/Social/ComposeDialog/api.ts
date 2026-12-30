import { RecordId, getSession, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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
  const user = await getCurrentUser()
  if (!user) return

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
  const extraList: unknown[] = Array.isArray(rawExtras)
    ? rawExtras
    : typeof rawExtras === 'string'
      ? [rawExtras]
      : []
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

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM social_post
      WHERE is_arrival = false
      ORDER BY sort_order ASC
      LIMIT 1
    `)
    .collect()
  const nextOrder = Number(rows?.[0]?.sort_order ?? 1) - 1
  const postRec = new RecordId('social_post', `p-${Date.now().toString(36)}`)
  const photos = photoSrc
    ? [
        {
          src: photoSrc,
          alt: photoAlt || 'Uploaded photo',
          caption: photoAlt || ''
        }
      ]
    : undefined
  const poll =
    pollQuestion && pollOpts.length >= 2
      ? {
          question: pollQuestion,
          closesIn: '24h left',
          options: pollOpts
        }
      : undefined
  const notes = threadNotes.length > 0 ? threadNotes : undefined

  await db
    .query(surql`
      CREATE ${postRec} CONTENT {
        author: ${new RecordId('user', user.id)},
        sort_order: ${nextOrder},
        is_arrival: false,
        pinned: false,
        body: ${text || pollQuestion || photoAlt || 'New photo'},
        likes: 0,
        reposts: 0,
        reply_count: 0,
        photos: ${photos},
        poll: ${poll},
        thread_notes: ${notes},
        created_at: time::now()
      }
    `)
    .collect()
}
