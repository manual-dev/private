import { INITIAL_CONVERSATIONS } from './data.ts'
import { ChatLayout } from './layout.tsx'
import { parseChatQuery } from './query.ts'

export const route = '/chat'

export function ChatView() {
  const query = parseChatQuery()
  return (
    <ChatLayout
      activeConv={INITIAL_CONVERSATIONS[0]}
      query={query}
      isRouteConv
    />
  )
}

export default ChatView
