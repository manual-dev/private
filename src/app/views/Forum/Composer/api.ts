import { rawId, surql, surqlOne } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const LINE_SPLIT_RE = /\r?\n/
const CURRENT_USER_ID = 'nina'

export async function getForumComposerUser(): Promise<{
  id: string
  name: string
  avatar: string
} | null> {
  const [row, err] = await surqlOne<{
    id: string
    name: string
    avatar: string
  }>`
    SELECT id, name, avatar FROM type::record('user', ${CURRENT_USER_ID}) LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!row) {
    return null
  }
  return {
    id: rawId(row.id),
    name: row.name,
    avatar: row.avatar
  }
}

export async function postReply({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  const body = typeof data.body === 'string' ? data.body.trim() : ''
  const parentId =
    typeof data.parentId === 'string' && data.parentId.trim()
      ? data.parentId.trim()
      : null

  if (!threadId || !body) {
    return
  }

  const paragraphs = body
    .split(LINE_SPLIT_RE)
    .map((line) => line.trim())
    .filter(Boolean)

  if (!paragraphs.length) {
    return
  }

  const id = `r_${Date.now().toString(36)}`
  const nowSec = Math.floor(Date.now() / 1000)

  await surql`
    CREATE type::record('forum_reply', ${id}) CONTENT {
      thread: type::record('forum_thread', ${rawId(threadId)}),
      parent: IF ${parentId} != NONE { type::record('forum_reply', ${parentId ? rawId(parentId) : ''}) } ELSE { NONE },
      author: type::record('user', ${CURRENT_USER_ID}),
      body: ${body},
      paragraphs: ${paragraphs},
      time_label: 'Just now',
      created_at: ${nowSec},
      votes: 1,
      upvoted: true,
      is_solution: false,
      is_own: true
    }
  `

  await surql`
    RELATE type::record('user', ${CURRENT_USER_ID})->authored->type::record('forum_reply', ${id});
    RELATE type::record('forum_reply', ${id})->replied_to->type::record(${parentId ? 'forum_reply' : 'forum_thread'}, ${parentId ? rawId(parentId) : rawId(threadId)});
  `

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)})
    SET time_label = 'Just now', updated_label = 'Updated just now'
  `
}
