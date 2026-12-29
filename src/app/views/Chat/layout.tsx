import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import { resolveChatConvId } from './api.ts'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { parseChatQuery } from './href.ts'
import { StageBarHeader, StageBarStrips } from './StageBar/index.tsx'
import * as css from './style.css'

export function chatConvHref(id: string): string {
  return `/chat/${encodeURIComponent(id)}`
}

export async function ChatLayout() {
  const query = parseChatQuery()
  const convId = await resolveChatConvId()

  return (
    <Shell>
      <div
        class={css.root}
        id='chat'
        data-conv-id={convId}
        data-route-conv='true'
        data-nav-filter={query.filter}
        data-nav-q={query.q}
        data-ctx-tab={query.panel}
        data-thread-id={query.thread}
        data-huddle='false'
        data-density={query.density}
        onload={browser.setupChat}
      >
        <Window
          scroll='none'
          sidebar={<NavPane />}
          header={<StageBarHeader />}
          context={<ContextPane />}
        >
          <div class={css.stageColumn}>
            <div class={css.stageStrips}>
              <StageBarStrips />
            </div>

            <MessageStream />
            <Composer />
          </div>
        </Window>

        <Overlays convId={convId} />
      </div>
    </Shell>
  )
}
