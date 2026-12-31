import { getContext } from '#context'
import { RecordId, getOrm, idStr } from '#db'
import NotFoundView from '../../NotFound/index.tsx'
import { ChatLayout } from '../layout.tsx'

export const route = '/chat/:id'

export async function ChatConversationView() {
  const ctx = getContext()
  const convId = idStr(ctx.params?.id ?? '')
  if (!convId) {
    ctx.statusCode = 404
    return <NotFoundView />
  }
  const db = await getOrm()
  const [row] = await db
    .select(new RecordId('chat_channel', convId))
    .return((c) => ({ id: c.id }))
  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ChatLayout convId={idStr(row.id)} />
}

export default ChatConversationView
