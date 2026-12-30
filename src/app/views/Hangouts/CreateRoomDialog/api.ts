import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

type RoomVibe = 'Live' | 'Music' | 'Cinema' | 'Nature'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function parseYouTubeId(raw: string): string {
  const trimmed = raw.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed
  }
  try {
    const u = new URL(trimmed)
    const v = u.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
      return v
    }
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) {
      return seg
    }
  } catch {
    // ignore malformed URL
  }
  return 'jfKfPfyJRdk'
}

export async function createHangoutRoom({
  data
}: ActionContext): Promise<Response | void> {
  const name = str(data.name).slice(0, 100)
  if (!name) {
    return
  }

  const rawVibe = str(data.vibe)
  const vibe: RoomVibe =
    rawVibe === 'Live' ||
    rawVibe === 'Music' ||
    rawVibe === 'Cinema' ||
    rawVibe === 'Nature'
      ? rawVibe
      : 'Music'
  const ytId = parseYouTubeId(str(data.ytUrl))
  const desc =
    str(data.desc).slice(0, 400) ||
    'A shared listening and watch room.'
  const slowMode = Math.max(0, Number(data.slowMode ?? 0) || 0)
  const id = `rm-${Date.now()}`

  await sql`
    INSERT INTO hangouts_rooms (
      id, name, vibe, status, host_id, yt_id, nocookie, thumb, now_playing,
      duration_sec, elapsed_sec, started_label, desc, pinned, intermission,
      intermission_note, slow_mode, emoji_only, viewers_json, quiet_count, topics_json, sort_order
    ) VALUES (
      ${id}, ${name}, ${vibe}, 'live', ${CURRENT_USER_ID}, ${ytId}, 1,
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
      'Live Stream', 3600, 0, 'Just started', ${desc}, 'Welcome in!', 0,
      'Back shortly.', ${slowMode}, 0, '["nina"]', 1, '[]', 99
    )
  `

  return new Response(null, {
    status: 303,
    headers: { Location: `/hangouts/${encodeURIComponent(id)}` }
  })
}
