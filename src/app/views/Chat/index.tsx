import { ChatLayout } from './layout.tsx'
import { getDefaultConvId } from './queries.ts'
import { parseChatQuery } from './query.ts'

export const route = '/chat'

export async function ChatView() {
  const query = parseChatQuery()
  const convId = await getDefaultConvId()
  return (
    <ChatLayout
      convId={convId}
      query={query}
      isRouteConv
    />
  )
}

export default ChatView
