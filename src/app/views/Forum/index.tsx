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
import { OP } from './OP/index.tsx'
import { Overlays } from './Overlays/index.tsx'
import { ReadingBar } from './ReadingBar/index.tsx'
import { ReplyList } from './Reply/index.tsx'
import {
  collectParticipants,
  countReplies,
  findSolution
} from './shared.tsx'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'

export const route = '/forum'

function serializeInitialData(): string {
  return JSON.stringify({
    currentUserId: CURRENT_USER_ID,
    channels: CHANNELS,
    members: MEMBERS,
    threads: INITIAL_THREADS,
    reactions: REACTION_CHOICES
  }).replaceAll('</', '<\\/')
}

export function ForumView() {
  const initialThread = INITIAL_THREADS[0]
  const opAuthor = MEMBERS[initialThread.authorId]
  const participants = collectParticipants(initialThread)
  const totalReplies = countReplies(initialThread.replies)
  const solution = findSolution(initialThread.replies)
  const solutionAuthor = solution
    ? MEMBERS[solution.authorId]
    : undefined
  const unreadTotal = INITIAL_THREADS.filter((t) => t.unread).length

  return (
    <Shell>
      <Window>
        <div
          class={css.root}
          id='forum'
          data-zen='false'
          data-context-open='true'
          onclick={browser.handleClick}
          oninput={browser.handleInput}
          onkeydown={browser.handleKeydown}
          onsubmit={browser.handleSubmit}
        >
          <ThreadList
            threads={INITIAL_THREADS}
            unreadTotal={unreadTotal}
          />

          <main
            class={css.readingPane}
            id='fr-reading-pane'
          >
            <ReadingBar thread={initialThread} />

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
                  thread={initialThread}
                  author={opAuthor}
                  totalReplies={totalReplies}
                  solution={solution}
                  solutionAuthor={solutionAuthor}
                />

                <ReplyList
                  replies={initialThread.replies}
                  opAuthorId={initialThread.authorId}
                  totalReplies={totalReplies}
                />

                <Composer />
              </div>
            </div>
          </main>

          <ContextPane
            thread={initialThread}
            threads={INITIAL_THREADS}
            participants={participants}
            totalReplies={totalReplies}
            solution={solution}
          />

          <Overlays />

          <div
            id='forum-payload'
            hidden
            data-json={serializeInitialData()}
          />
        </div>
      </Window>
    </Shell>
  )
}

export default ForumView
