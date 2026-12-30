import { asRoot, surql } from '#database'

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
  await asRoot(
    () => surql`
      CREATE type::record('hangout_poll', ${id}) CONTENT {
        room: type::record('hangout_room', ${roomId}),
        question: ${question},
        options: ${options},
        created_at: ${Date.now()}
      }
    `
  )
}
