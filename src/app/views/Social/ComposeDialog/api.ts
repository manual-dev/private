import { RecordId, getOrm, time } from '#db'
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

  const db = await getOrm()
  const [first] = await db
    .select('social_post')
    .where((p) => p.is_arrival.eq(false))
    .orderBy('sort_order', 'ASC')
    .limit(1)
    .return((p) => ({ sort_order: p.sort_order }))

  const nextOrder = Number(first?.sort_order ?? 1) - 1
  const postId = `p-${Date.now().toString(36)}`
  const postRec = new RecordId('social_post', postId)
  const photos = photoSrc
    ? [
        {
          src: photoSrc,
          alt: photoAlt || 'Uploaded photo',
          caption: photoAlt || ''
        }
      ]
    : undefined
  const notes = threadNotes.length > 0 ? threadNotes : undefined
  const now = new Date()

  await db.create('social_post', postId).set({
    author: new RecordId('user', user.id),
    sort_order: nextOrder,
    is_arrival: false,
    pinned: false,
    body: text || pollQuestion || photoAlt || 'New photo',
    likes: 0,
    reposts: 0,
    reply_count: 0,
    photos,
    thread_notes: notes,
    created_at: now
  })

  if (pollQuestion && pollOpts.length >= 2) {
    await db
      .create('social_poll', `sp-${Date.now().toString(36)}`)
      .set({
        post: postRec,
        question: pollQuestion,
        closes_in: '24h left',
        options: pollOpts,
        created_at: now
      })
  }
}
