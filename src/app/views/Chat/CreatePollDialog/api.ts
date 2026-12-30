import { RecordId, getSession, idStr, surql } from '#database'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function createPoll({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const convId =
    typeof data.convId === 'string' ? idStr(data.convId.trim()) : ''
  const question =
    typeof data.question === 'string' ? data.question.trim() : ''
  const rawOptions =
    typeof data.options === 'string' ? data.options : ''
  const options = rawOptions
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6)

  if (!convId || !question || options.length < 2) return

  const stamp = Date.now().toString(36)
  const msgRec = new RecordId('chat_message', `m-poll-${stamp}`)
  const pollRec = new RecordId('chat_poll', `pl-${stamp}`)
  const chRec = new RecordId('chat_channel', convId)
  const userRec = new RecordId('user', user.id)
  const pollOptions = options.map((label) => ({ label, votes: 0 }))

  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ sort_order?: number }>]>(surql`
      SELECT sort_order FROM chat_message
      WHERE channel = ${chRec}
      ORDER BY sort_order DESC
      LIMIT 1
    `)
    .collect()
  const sortOrder = Number(rows?.[0]?.sort_order ?? 0) + 1
  const body = `Poll: ${question}`

  await db
    .query(surql`
      CREATE ${msgRec} CONTENT {
        channel: ${chRec},
        author: ${userRec},
        sort_order: ${sortOrder},
        body: ${body},
        kind: 'default',
        pinned: false,
        edited: false,
        media: [],
        mention_ids: [],
        created_at: time::now()
      };
      CREATE ${pollRec} CONTENT {
        message: ${msgRec},
        question: ${question},
        options: ${pollOptions},
        created_at: time::now()
      };
    `)
    .collect()
}
