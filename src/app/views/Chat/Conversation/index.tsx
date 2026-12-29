import { getContext } from '#context'
import NotFoundView from '../../NotFound/index.tsx'
import { chatConvExists } from '../api.ts'
import { ChatLayout } from '../layout.tsx'

export const route = '/chat/:id'

export async function ChatConversationView() {
  const ctx = getContext()
  const convId = ctx.params?.id ?? ''

  if (!(await chatConvExists(convId))) {
    ctx.statusCode = 404
    return <NotFoundView />
  }

  return <ChatLayout />
}

export default ChatConversationView
