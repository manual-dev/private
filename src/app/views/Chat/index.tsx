import { INITIAL_CONVERSATIONS } from './data.ts'
import { ChatLayout } from './layout.tsx'

export const route = '/chat'

export function ChatView() {
  return (
    <ChatLayout
      activeConv={INITIAL_CONVERSATIONS[0]}
      isRouteConv={false}
    />
  )
}

export default ChatView
