import { Icon } from '#ui'
import { WindowHeader } from '../../Window/index.tsx'
import {
  buildForumHref,
  getForumThreadId,
  parseForumQuery
} from '../href.ts'
import {
  getForumReadingBarMeta,
  toggleThreadBookmark,
  toggleThreadWatch
} from './api.ts'
import { jumpToSolution } from '../browser.ts'
import { openNewThreadModal } from '../Overlays/browser.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function ReadingBarHeader() {
  const threadId = getForumThreadId()
  const backHref = buildForumHref(parseForumQuery(), {}, '/forum')
  const thread = await getForumReadingBarMeta(threadId)

  if (!thread) {
    return null
  }

  const actions = (
    <>
      <button
        type='button'
        class={css.jumpBtn}
        id='fr-jump-solution'
        hidden={!thread.solved}
        title='Jump to accepted answer (H)'
        onclick={jumpToSolution}
      >
        <Icon
          name='check-circle'
          weight='fill'
          size={12}
        />
        <span>Solution</span>
        <kbd>H</kbd>
      </button>

      <button
        type='button'
        class={css.newBtn}
        data-action='new-thread'
        title='New thread (N)'
        aria-label='New thread'
        onclick={openNewThreadModal}
      >
        <Icon
          name='plus'
          size={14}
        />
        <span>New thread</span>
      </button>

      <button
        action={toggleThreadWatch}
        data={{ threadId: thread.id }}
        class={css.iconBtn}
        id='fr-watch-btn'
        aria-pressed={thread.watching ? 'true' : 'false'}
        title={thread.watching ? 'Watching thread' : 'Watch thread'}
        aria-label='Watch thread'
      >
        <Icon
          name='bell'
          weight={thread.watching ? 'fill' : 'regular'}
          size={15}
        />
      </button>

      <button
        action={toggleThreadBookmark}
        data={{ threadId: thread.id }}
        class={css.iconBtn}
        id='fr-bookmark-btn'
        aria-pressed={thread.saved ? 'true' : 'false'}
        title={thread.saved ? 'Bookmarked' : 'Bookmark thread'}
        aria-label='Bookmark thread'
      >
        <Icon
          name='bookmark-simple'
          weight={thread.saved ? 'fill' : 'regular'}
          size={15}
        />
      </button>

      <button
        type='button'
        class={css.iconBtn}
        id='fr-copy-link'
        title='Copy link'
        aria-label='Copy thread link'
        onclick={browser.copyThreadLink}
      >
        <Icon
          name='link'
          size={15}
        />
      </button>
    </>
  )

  const leading = (
    <a
      href={backHref}
      class={css.backBtn}
      id='fr-back-to-topics'
      aria-label='Back to topics'
      title='Back to topics'
    >
      <Icon
        name='arrow-left'
        size={14}
      />
      <span>Topics</span>
    </a>
  )

  return (
    <WindowHeader leading={leading} actions={actions}>
      <div class={css.pbLeft}>
        <div
          class={css.pbTitleStack}
          id='fr-pane-bar'
          data-scrolled='false'
        >
          <span
            class={css.pbCrumb}
            id='fr-pane-crumb'
          >
            {thread.channelLabel} · {thread.num}
          </span>
          <span
            class={css.pbLiveTitle}
            id='fr-pane-live-title'
          >
            {thread.title}
          </span>
        </div>

        <span
          class={css.pbStatus}
          id='fr-pane-status'
          data-solved={thread.solved ? 'true' : 'false'}
        >
          {thread.solved ? 'Solved' : 'Open'}
        </span>
      </div>
    </WindowHeader>
  )
}

export function ReadingProgress() {
  return (
    <div
      class={css.readProgress}
      id='fr-read-progress'
      aria-hidden='true'
    />
  )
}
