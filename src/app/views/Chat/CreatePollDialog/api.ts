import { asRoot, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CHAT_CURRENT_USER_ID = 'nina'

export async function createPoll({
  data
}: ActionContext): Promise<void> {
  const convId =
    typeof data.convId === 'string' ? data.convId.trim() : ''
  const question =
    typeof data.question === 'string' ? data.question.trim() : ''
  const rawOptions =
    typeof data.options === 'string' ? data.options : ''
  const options = rawOptions
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6)

  if (!convId || !question || options.length < 2) {
    return
  }

  const stamp = Date.now().toString(36)
  const msgId = `m-poll-${stamp}`
  const pollId = `pl-${stamp}`
  const pollOptions = options.map((label) => ({ label, votes: 0 }))

  await asRoot(async () => {
    const [rows] = await surql<{ sort_order?: number }>`
      SELECT sort_order FROM chat_message
      WHERE channel = type::record('chat_channel', ${convId})
      ORDER BY sort_order DESC
      LIMIT 1
    `
    const sortOrder = (rows?.[0]?.sort_order ?? 0) + 1
    const body = `Poll: ${question}`

    await surql`
      CREATE type::record('chat_message', ${msgId}) CONTENT {
        channel: type::record('chat_channel', ${convId}),
        author: type::record('user', ${CHAT_CURRENT_USER_ID}),
        time_label: 'Just now',
        sort_order: ${sortOrder},
        body: ${body},
        text: ${body},
        kind: 'default',
        pinned: false,
        bookmarked: false,
        created_at: time::unix(time::now())
      };
      RELATE type::record('user', ${CHAT_CURRENT_USER_ID})->authored->type::record('chat_message', ${msgId});
      CREATE type::record('chat_poll', ${pollId}) CONTENT {
        message: type::record('chat_message', ${msgId}),
        question: ${question},
        options: ${pollOptions},
        picked_option_idx: NONE
      };
    `
  })
}
