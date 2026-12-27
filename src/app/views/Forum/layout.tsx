import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import {
  CHANNELS,
  CURRENT_USER_ID,
  INITIAL_THREADS,
  MEMBERS,
  REACTION_CHOICES
} from './data.ts'
import type { ForumThread } from './data.ts'
import { OP } from './OP/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import type { ForumQueryState } from './query.ts'
import { ReadingBarHeader, ReadingProgress } from './ReadingBar/index.tsx'
import { ReplyList } from './Reply/index.tsx'
import {
  collectParticipants,
  countReplies,
  findSolution
} from './shared.tsx'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'

function serializeInitialData(): string {
  return JSON.stringify({
    currentUserId: CURRENT_USER_ID,
    channels: CHANNELS,
    members: MEMBERS,
    threads: INITIAL_THREADS,
    reactions: REACTION_CHOICES
  }).replaceAll('</', '<\\/')
}

export function filterForumThreads(
  threads: ForumThread[],
  query: ForumQueryState
): ForumThread[] {
  const q = query.q.toLowerCase()
  const filtered = threads.filter((t) => {
    if (query.channel !== 'all' && t.channel !== query.channel) {
      return false
    }
    if (query.status === 'unread' && !t.unread) {
      return false
    }
    if (query.status === 'solved' && !t.solved) {
      return false
    }
    if (query.status === 'saved' && !t.saved) {
      return false
    }
    if (query.author && t.authorId !== query.author) {
      return false
    }
    if (query.tag && !t.tags.includes(query.tag)) {
      return false
    }
    if (!q) {
      return true
    }
    const authorName = MEMBERS[t.authorId]?.name.toLowerCase() ?? ''
    return (
      t.title.toLowerCase().includes(query.q.toLowerCase()) ||
      t.preview.toLowerCase().includes(q) ||
      t.num.toLowerCase().includes(q) ||
      authorName.includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
    )
  })

  if (query.sort === 'top') {
    return [...filtered].sort((a, b) => b.votes - a.votes)
  }
  if (query.sort === 'new') {
    return [...filtered].sort((a, b) => b.createdAt - a.createdAt)
  }
  return filtered
}

export function ForumLayout({
  activeThread,
  query,
  isRouteThread
}: {
  activeThread: ForumThread
  query: ForumQueryState
  isRouteThread: boolean
}) {
  const filteredThreads = filterForumThreads(INITIAL_THREADS, query)
  const opAuthor = MEMBERS[activeThread.authorId]
  const participants = collectParticipants(activeThread)
  const totalReplies = countReplies(activeThread.replies)
  const solution = findSolution(activeThread.replies)
  const solutionAuthor = solution
    ? MEMBERS[solution.authorId]
    : undefined
  const unreadTotal = INITIAL_THREADS.filter((t) => t.unread).length
  const threadBasePath = isRouteThread
    ? `/forum/${encodeURIComponent(activeThread.id)}`
    : '/forum'

  return (
    <Shell>
      <div
        class={css.root}
        id='forum'
        data-thread-id={activeThread.id}
        data-route-thread={isRouteThread ? 'true' : 'false'}
        data-channel={query.channel}
        data-status={query.status}
        data-sort={query.sort}
        data-tag={query.tag}
        data-author={query.author}
        onclick={browser.handleClick}
        oninput={browser.handleInput}
        onkeydown={browser.handleKeydown}
        onsubmit={browser.handleSubmit}
        onload={browser.setupForum}
      >
        <Window
          scroll='none'
          sidebar={
            <ThreadList
              threads={filteredThreads}
              unreadTotal={unreadTotal}
              activeThreadId={activeThread.id}
              query={query}
            />
          }
          header={<ReadingBarHeader thread={activeThread} />}
          context={
            <ContextPane
              thread={activeThread}
              threads={INITIAL_THREADS}
              participants={participants}
              totalReplies={totalReplies}
              solution={solution}
              query={query}
              basePath={threadBasePath}
            />
          }
        >
          <ReadingProgress />

          <div
            class={css.threadScroll}
            id='fr-thread-scroll'
            onscroll={browser.syncThreadScroll}
          >
            <div
              class={css.readingColumn}
              id='fr-reading-column'
            >
              <OP
                thread={activeThread}
                author={opAuthor}
                totalReplies={totalReplies}
                solution={solution}
                solutionAuthor={solutionAuthor}
                query={query}
                basePath={threadBasePath}
              />

              <ReplyList
                replies={activeThread.replies}
                opAuthorId={activeThread.authorId}
                totalReplies={totalReplies}
                query={query}
                basePath={threadBasePath}
              />

              <Composer />
            </div>
          </div>
        </Window>

        <Overlays />

        <div
          id='forum-payload'
          hidden
          data-json={serializeInitialData()}
        />
      </div>
    </Shell>
  )
}
