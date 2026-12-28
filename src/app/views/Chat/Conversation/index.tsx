import { getContext } from '#context'
import NotFoundView from '../../NotFound/index.tsx'
import { ChatLayout } from '../layout.tsx'
import { convExists } from '../queries.ts'
import { parseChatQuery } from '../query.ts'

export const route = '/chat/:id'

export async function ChatConversationView() {
  const ctx = getContext()
  const convId = ctx.params?.id ?? ''

  if (!(await convExists(convId))) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  const query = parseChatQuery()

  return (
    <ChatLayout
      convId={convId}
      query={query}
      isRouteConv
    />
  )
}

export default ChatConversationView
