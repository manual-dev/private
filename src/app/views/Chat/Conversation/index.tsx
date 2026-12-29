import { getContext } from '#context'
import { sql } from '#database'
import NotFoundView from '../../NotFound/index.tsx'
import { ChatLayout } from '../layout.tsx'

export const route = '/chat/:id'

export async function ChatConversationView() {
  const ctx = getContext()
  const convId = ctx.params?.id ?? ''
  const [rows, err] = await sql<{ id: string }>`
    SELECT id FROM chat_conversations WHERE id = ${convId} LIMIT 1
  `
  if (err) {
    throw err
  }
  if (!rows[0]) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ChatLayout convId={rows[0].id} />
}

export default ChatConversationView
