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
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { StageBar } from './StageBar/index.tsx'
import * as css from './style.css'

export const route = '/chat'

export function ChatView() {
  const activeConv = INITIAL_CONVERSATIONS[0]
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
  const threadAuthor = MEMBERS[activeThreadMsg.authorId] ?? MEMBERS.maya

  return (
    <Shell>
      <Window>
        <div
          class={css.root}
          id='chat'
          data-zen='false'
          data-panel='open'
          data-huddle='false'
          data-density='balanced'
          onclick={browser.handleClick}
          oninput={browser.handleInput}
          onchange={browser.handleChange}
          onkeydown={browser.handleKeydown}
          onsubmit={browser.handleSubmit}
        >
          <div
            id='chat-payload'
            hidden
            data-json={serializeInitialData()}
          />

          <NavPane
            channels={channels}
            dms={dms}
            me={me}
            activeCount={activeCount}
            totalUnread={totalUnread}
          />

          <section
            class={css.stagePane}
            id='ch-stage-pane'
            aria-label='Conversation stream'
          >
            <StageBar
              activeConv={activeConv}
              pinnedMsgs={pinnedMsgs}
            />

            <MessageStream activeConv={activeConv} />

            <Composer activeConv={activeConv} />
          </section>

          <ContextPane
            activeThreadMsg={activeThreadMsg}
            threadAuthor={threadAuthor}
            pinnedCount={pinnedMsgs.length}
          />

          <Overlays />
        </div>
      </Window>
    </Shell>
  )
}

export default ChatView
