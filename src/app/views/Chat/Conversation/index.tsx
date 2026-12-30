import { getContext } from '#context'
import { RecordId, getSession, idStr, surql } from '#database'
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
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM ${new RecordId('chat_channel', convId)} LIMIT 1
    `)
    .collect()
  const row = rows?.[0]
  if (!row) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ChatLayout convId={idStr(row.id)} />
}

export default ChatConversationView
