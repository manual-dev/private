import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function createHangoutPoll({
  data
}: ActionContext): Promise<void> {
  const roomId = str(data.roomId)
  const question = str(data.question).slice(0, 160)
  const rawOptions = str(data.options)
  if (!roomId || !question || !rawOptions) {
    return
  }

  const options = rawOptions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((label) => ({ label, votes: 0 }))
  if (options.length < 2) {
    return
  }

  const id = `pl-${Date.now()}`
  await sql`
    INSERT INTO hangouts_polls (id, room_id, question, options_json, created_at)
    VALUES (${id}, ${roomId}, ${question}, ${JSON.stringify(options)}, ${Date.now()})
  `
}
