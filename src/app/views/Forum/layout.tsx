import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { OP } from './OP/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { buildForumHref, type ForumQueryState } from './query.ts'
import { ReadingBarHeader, ReadingProgress } from './ReadingBar/index.tsx'
import { ReplyList } from './Reply/index.tsx'
import * as css from './style.css'

export function ForumLayout({
  threadId,
  query,
  isRouteThread
}: {
  threadId: string
  query: ForumQueryState
  isRouteThread: boolean
}) {
  const threadBasePath = isRouteThread
    ? `/forum/${encodeURIComponent(threadId)}`
    : '/forum'
  const backHref = buildForumHref(query, {}, '/forum')

  return (
    <Shell>
      <div
        class={css.root}
        id='forum'
        data-page='thread'
        data-thread-id={threadId}
        data-route-thread={isRouteThread ? 'true' : 'false'}
        data-channel={query.channel}
        data-status={query.status}
        data-sort={query.sort}
        data-tag={query.tag}
        data-author={query.author}
        onload={browser.setupForum}
      >
        <Window
          scroll='none'
          header={<ReadingBarHeader threadId={threadId} backHref={backHref} />}
          context={
            <ContextPane
              threadId={threadId}
              query={query}
              basePath={threadBasePath}
            />
          }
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
                <OP
                  threadId={threadId}
                  query={query}
                  basePath={threadBasePath}
                />

                <ReplyList
                  threadId={threadId}
                  query={query}
                  basePath={threadBasePath}
                />

                <Composer threadId={threadId} />
              </div>
            </div>
          </div>
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}
