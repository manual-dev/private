import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function addForumReaction({
  data
}: ActionContext): Promise<void> {
  const targetType = data.targetType === 'reply' ? 'reply' : 'thread'
  const targetId =
    typeof data.targetId === 'string' ? data.targetId.trim() : ''
  const emoji =
    typeof data.emoji === 'string' ? data.emoji.trim() : ''

  if (!targetId || !emoji || emoji.length > 16) {
    return
  }

  const [existing, err] = await sql<{
    count: number
    active: number
  }>`
    SELECT count, active FROM forum_reactions
    WHERE target_type = ${targetType} AND target_id = ${targetId} AND emoji = ${emoji}
    LIMIT 1
  `
  if (err) {
    throw err
  }

  if (existing[0]) {
    await sql`
      UPDATE forum_reactions
      SET count = CASE WHEN active = 1 THEN MAX(0, count - 1) ELSE count + 1 END,
          active = CASE WHEN active = 1 THEN 0 ELSE 1 END
      WHERE target_type = ${targetType} AND target_id = ${targetId} AND emoji = ${emoji}
    `
    return
  }

  await sql`
    INSERT INTO forum_reactions (target_type, target_id, emoji, count, active)
    VALUES (${targetType}, ${targetId}, ${emoji}, 1, 1)
  `
}
