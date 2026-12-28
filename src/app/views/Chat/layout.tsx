import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { StageBarHeader, StageBarStrips } from './StageBar/index.tsx'
import * as css from './style.css'

import type { ChatQueryState } from './query.ts'

export function chatConvHref(id: string): string {
  return `/chat/${encodeURIComponent(id)}`
}

export function ChatLayout({
  convId,
  query,
  isRouteConv
}: {
  convId: string
  query: ChatQueryState
  isRouteConv: boolean
}) {
  return (
    <Shell>
      <div
        class={css.root}
        id='chat'
        data-conv-id={convId}
        data-route-conv={isRouteConv ? 'true' : 'false'}
        data-nav-filter={query.filter}
        data-nav-q={query.q}
        data-ctx-tab={query.panel}
        data-thread-id={query.thread}
        data-huddle='false'
        data-density='balanced'
        onload={browser.setupChat}
      >
        <Window
          scroll='none'
          sidebar={<NavPane activeConvId={convId} query={query} />}
          header={<StageBarHeader convId={convId} />}
          context={<ContextPane convId={convId} query={query} />}
        >
          <div class={css.stageColumn}>
            <div class={css.stageStrips}>
              <StageBarStrips convId={convId} query={query} />
            </div>

            <MessageStream convId={convId} query={query} />

            <Composer convId={convId} />
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
