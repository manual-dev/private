import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import {
  CURRENT_USER_ID,
  INITIAL_CONVERSATIONS,
  MEMBERS
} from './data.ts'
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { matchesChatNavFilter } from './query.ts'
import { StageBarHeader, StageBarStrips } from './StageBar/index.tsx'
import * as css from './style.css'

import type { ChatConversation } from './data.ts'
import type { ChatQueryState } from './query.ts'

export function chatConvHref(id: string): string {
  return `/chat/${encodeURIComponent(id)}`
}

export function ChatLayout({
  activeConv,
  query,
  isRouteConv
}: {
  activeConv: ChatConversation
  query: ChatQueryState
  isRouteConv: boolean
}) {
  const channels = INITIAL_CONVERSATIONS.filter(
    (c) =>
      c.kind === 'channel' && matchesChatNavFilter(c, query.filter, query.q)
  )
  const dms = INITIAL_CONVERSATIONS.filter(
    (c) => c.kind === 'dm' && matchesChatNavFilter(c, query.filter, query.q)
  )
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
  const activeThreadMsg =
    (query.thread
      ? activeConv.messages.find((m) => m.id === query.thread)
      : undefined) ?? activeConv.messages[0]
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
        data-nav-filter={query.filter}
        data-nav-q={query.q}
        data-ctx-tab={query.panel}
        data-thread-id={activeThreadMsg?.id ?? ''}
        data-huddle='false'
        data-density='balanced'
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onchange={browser.handleChange}
        onkeydown={browser.handleKeydown}
        onsubmit={browser.handleSubmit}
        onload={browser.setupChat}
      >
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
              query={query}
            />
          }
          header={<StageBarHeader activeConv={activeConv} />}
          context={
            <ContextPane
              activeConv={activeConv}
              allConversations={INITIAL_CONVERSATIONS}
              activeThreadMsg={activeThreadMsg}
              threadAuthor={threadAuthor}
              pinnedMsgs={pinnedMsgs}
              query={query}
            />
          }
        >
          <div class={css.stageColumn}>
            <div class={css.stageStrips}>
              <StageBarStrips
                pinnedMsgs={pinnedMsgs}
                convId={activeConv.id}
                query={query}
              />
            </div>

            <MessageStream activeConv={activeConv} query={query} />

            <Composer activeConv={activeConv} />
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
