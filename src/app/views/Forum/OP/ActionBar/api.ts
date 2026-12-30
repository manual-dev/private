import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../../framework/jsx.ts'

export async function toggleThreadVote({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  if (!threadId) {
    return
  }

  await surql`
    UPDATE type::record('forum_thread', ${rawId(threadId)})
    SET votes = IF upvoted { math::max([0, (votes ?? 0) - 1]) } ELSE { (votes ?? 0) + 1 },
        upvoted = !upvoted
  `
}

export async function toggleThreadReaction({
  data
}: ActionContext): Promise<void> {
  const threadId =
    typeof data.threadId === 'string' ? data.threadId : ''
  const emoji = typeof data.emoji === 'string' ? data.emoji : ''
  if (!threadId || !emoji) {
    return
  }

  await surql`
    UPDATE reacted
    SET active = !(active ?? true),
        count = IF (active ?? true) { math::max([0, (count ?? 1) - 1]) } ELSE { (count ?? 0) + 1 }
    WHERE out = type::record('forum_thread', ${rawId(threadId)}) AND emoji = ${emoji}
  `
}
