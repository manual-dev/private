import { getContext } from '#context'
import { INITIAL_CONVERSATIONS } from '../data.ts'
import { ChatLayout } from '../layout.tsx'
import NotFoundView from '../../NotFound/index.tsx'

export const route = '/chat/:id'

export function ChatConversationView() {
  const ctx = getContext()
  const convId = ctx.params?.id ?? ''
  const conv = INITIAL_CONVERSATIONS.find((c) => c.id === convId)

  if (!conv) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return (
    <ChatLayout
      activeConv={conv}
      isRouteConv
    />
  )
}

export default ChatConversationView
