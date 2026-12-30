import { RecordId, getSession, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

type RoomVibe = 'Live' | 'Music' | 'Cinema' | 'Nature'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function parseYouTubeId(raw: string): string {
  const trimmed = raw.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
  try {
    const u = new URL(trimmed)
    const v = u.searchParams.get('v')
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v
    const seg = u.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg
  } catch {
    // ignore malformed URL
  }
  return 'jfKfPfyJRdk'
}

export async function createHangoutRoom({
  data
}: ActionContext): Promise<Response | void> {
  const user = await getCurrentUser()
  if (!user) {
    return new Response(null, {
      status: 303,
      headers: { Location: '/login?next=/hangouts' }
    })
  }

  const name = str(data.name).slice(0, 100)
  if (!name) return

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
  const userRec = new RecordId('user', user.id)

  const db = await getSession()
  const [createdRows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      LET $room = (CREATE hangout_room CONTENT {
        name: ${name},
        vibe: ${vibe},
        status: 'live',
        host: ${userRec},
        yt_id: ${ytId},
        nocookie: true,
        thumb: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
        now_playing: 'Live Stream',
        duration_sec: 3600,
        elapsed_sec: 0,
        started_at: time::now(),
        description: ${desc},
        pinned: 'Welcome in!',
        intermission: false,
        intermission_note: 'Back shortly.',
        slow_mode: ${slowMode},
        emoji_only: false,
        quiet_count: 1,
        topics: [],
        sort_order: 99
      })[0];
      RELATE ${userRec}->joined_room->$room.id;
      RETURN $room;
    `)
    .collect()

  const createdId = createdRows?.[0]?.id
    ? String(createdRows[0].id).split(':').slice(1).join(':')
    : ''
  return new Response(null, {
    status: 303,
    headers: {
      Location: createdId
        ? `/hangouts/${encodeURIComponent(createdId.replace(/^[`⟨]|[`⟩]$/g, ''))}`
        : '/hangouts'
    }
  })
}
