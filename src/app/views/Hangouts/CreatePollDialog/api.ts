import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function createHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const roomId = idStr(str(data.roomId))
  const question = str(data.question).slice(0, 160)
  const rawOptions = str(data.options)
  if (!roomId || !question || !rawOptions) return

  const options = rawOptions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((label) => ({ label, votes: 0 }))
  if (options.length < 2) return

  const db = await getSession()
  await db
    .query(surql`
      CREATE ${new RecordId('hangout_poll', `pl-${Date.now()}`)} CONTENT {
        room: ${new RecordId('hangout_room', roomId)},
        question: ${question},
        options: ${options},
        created_at: time::now()
      }
    `)
    .collect()
}
