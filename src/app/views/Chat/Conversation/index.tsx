import { getContext } from '#context'
import { rawId, surqlOne } from '#database'
import NotFoundView from '../../NotFound/index.tsx'
import { ChatLayout } from '../layout.tsx'

export const route = '/chat/:id'

export async function ChatConversationView() {
  const ctx = getContext()
  const convId = ctx.params?.id ?? ''
  const [row, err] = await surqlOne<{ id: string }>`
    SELECT id FROM type::record('chat_channel', ${convId})
  `
  if (err) {
    throw err
  }
  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ChatLayout convId={rawId(row.id)} />
}

export default ChatConversationView
