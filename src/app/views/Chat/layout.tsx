import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import {
  CURRENT_USER_ID,
  INITIAL_CONVERSATIONS,
  MEMBERS,
  serializeInitialData
} from './data.ts'
import type { ChatConversation } from './data.ts'
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { StageBarHeader, StageBarStrips } from './StageBar/index.tsx'
import * as css from './style.css'

export function chatConvHref(id: string): string {
  return `/chat/${encodeURIComponent(id)}`
}

export function ChatLayout({
  activeConv,
  isRouteConv
}: {
  activeConv: ChatConversation
  isRouteConv: boolean
}) {
  const channels = INITIAL_CONVERSATIONS.filter(
    (c) => c.kind === 'channel'
  )
  const dms = INITIAL_CONVERSATIONS.filter((c) => c.kind === 'dm')
  const memberList = Object.values(MEMBERS)
  const me = MEMBERS[CURRENT_USER_ID] ?? MEMBERS.nina
  const activeCount = memberList.filter(
    (m) => m.presence !== 'Away'
  ).length
  const totalUnread = INITIAL_CONVERSATIONS.reduce(
    (sum, c) => sum + c.unread,
    0
  )
  const pinnedMsgs = activeConv.messages.filter(
    (m) => m.pinned || m.kind === 'decision'
  )
  const activeThreadMsg = activeConv.messages[0]
  const threadAuthor =
    (activeThreadMsg ? MEMBERS[activeThreadMsg.authorId] : undefined) ??
    MEMBERS.maya

  return (
    <Shell>
      <div
        class={css.root}
        id='chat'
        data-conv-id={activeConv.id}
        data-route-conv={isRouteConv ? 'true' : 'false'}
        data-huddle='false'
        data-density='balanced'
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onchange={browser.handleChange}
        onkeydown={browser.handleKeydown}
        onsubmit={browser.handleSubmit}
        onload={browser.setupChat}
      >
        <div
          id='chat-payload'
          hidden
          data-json={serializeInitialData()}
        />

        <Window
          scroll='none'
          sidebar={
            <NavPane
              channels={channels}
              dms={dms}
              me={me}
              activeCount={activeCount}
              totalUnread={totalUnread}
              activeConvId={activeConv.id}
            />
          }
          header={<StageBarHeader activeConv={activeConv} />}
          context={
            <ContextPane
              activeThreadMsg={activeThreadMsg}
              threadAuthor={threadAuthor}
              pinnedCount={pinnedMsgs.length}
            />
          }
        >
          <StageBarStrips pinnedMsgs={pinnedMsgs} />

          <MessageStream activeConv={activeConv} />

          <Composer activeConv={activeConv} />
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
