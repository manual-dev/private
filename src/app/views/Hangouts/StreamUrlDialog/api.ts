import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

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

export async function updateHangoutStream({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const rawUrl = str(data.ytUrl)
  if (!roomId || !rawUrl) return

  const ytId = parseYouTubeId(rawUrl)
  const note = str(data.intermissionNote).slice(0, 200)
  const nocookie =
    data.nocookie === 'on' ||
    data.nocookie === 'true' ||
    data.nocookie === '1'

  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('hangout_room', roomId)}
      SET yt_id = ${ytId},
          nocookie = ${nocookie},
          intermission_note = ${note || 'Back shortly.'},
          elapsed_sec = 0,
          started_at = time::now()
    `)
    .collect()
}
