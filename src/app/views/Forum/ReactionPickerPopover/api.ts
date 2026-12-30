import { rawId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

export async function addForumReaction({
  data
}: ActionContext): Promise<void> {
  const targetType = data.targetType === 'reply' ? 'reply' : 'thread'
  const targetTable = targetType === 'reply' ? 'forum_reply' : 'forum_thread'
  const targetId =
    typeof data.targetId === 'string' ? data.targetId.trim() : ''
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''

  if (!targetId || !emoji || emoji.length > 16) {
    return
  }

  const [existing, err] = await surql<{
    id: string
    count?: number
    active?: boolean
  }>`
    SELECT id, count, active FROM reacted
    WHERE out = type::record(${targetTable}, ${rawId(targetId)}) AND emoji = ${emoji}
    LIMIT 1
  `
  if (err) {
    throw err
  }

  if (existing[0]) {
    await surql`
      UPDATE reacted
      SET active = !(active ?? true),
          count = IF (active ?? true) { math::max([0, (count ?? 1) - 1]) } ELSE { (count ?? 0) + 1 }
      WHERE out = type::record(${targetTable}, ${rawId(targetId)}) AND emoji = ${emoji}
    `
    return
  }

  await surql`
    RELATE type::record('user', ${CURRENT_USER_ID})->reacted->type::record(${targetTable}, ${rawId(targetId)})
    SET emoji = ${emoji}, count = 1, active = true
  `
}
