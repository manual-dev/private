import { asRoot, surql } from '#database'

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

  await asRoot(
    () => surql`
      CREATE type::record('hangout_room', ${id}) CONTENT {
        name: ${name},
        vibe: ${vibe},
        status: 'live',
        live: true,
        host: type::record('user', ${CURRENT_USER_ID}),
        yt_id: ${ytId},
        nocookie: true,
        thumb: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
        now_playing: 'Live Stream',
        duration_sec: 3600,
        elapsed_sec: 0,
        started_label: 'Just started',
        desc: ${desc},
        topic: ${desc},
        pinned: 'Welcome in!',
        intermission: false,
        intermission_note: 'Back shortly.',
        slow_mode: ${slowMode},
        emoji_only: false,
        viewers: ['nina'],
        quiet_count: 1,
        topics: [],
        queue: [],
        moments: [],
        sort_order: 99,
        created_at: time::unix(time::now())
      };
      RELATE type::record('user', ${CURRENT_USER_ID})->hosted->type::record('hangout_room', ${id});
      RELATE type::record('user', ${CURRENT_USER_ID})->joined_room->type::record('hangout_room', ${id});
    `
  )

  return new Response(null, {
    status: 303,
    headers: { Location: `/hangouts/${encodeURIComponent(id)}` }
  })
}
