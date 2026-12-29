import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { OP } from './OP/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { getForumThreadId, parseForumQuery } from './query.ts'
import { ReadingBarHeader, ReadingProgress } from './ReadingBar/index.tsx'
import { ReplyList } from './Reply/index.tsx'
import * as css from './style.css'

export function ForumLayout() {
  const threadId = getForumThreadId()
  const query = parseForumQuery()

  return (
    <Shell>
      <div
        class={css.root}
        id='forum'
        data-page='thread'
        data-thread-id={threadId}
        data-route-thread='true'
        data-channel={query.channel}
        data-status={query.status}
        data-sort={query.sort}
        data-tag={query.tag}
        data-author={query.author}
        onload={browser.setupForum}
      >
        <Window
          scroll='none'
          header={<ReadingBarHeader />}
          context={<ContextPane />}
        >
          <div class={css.stageColumn}>
            <ReadingProgress />

            <div
              class={css.threadScroll}
              id={`fr-thread-scroll-${threadId}`}
              data-thread-scroll=''
              onload={browser.setupThreadPage}
              onscroll={browser.syncThreadScroll}
            >
              <div
                class={css.readingColumn}
                id='fr-reading-column'
              >
                <OP />
                <ReplyList />
                <Composer />
              </div>
            </div>
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
