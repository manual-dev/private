import { Icon } from '#ui'
import { getChannelLabel } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
import type { ForumThread } from '../data.ts'

export function ReadingBar({ thread }: { thread: ForumThread }) {
  return (
    <header
      class={parentCss.paneBar}
      id='fr-pane-bar'
      data-scrolled='false'
    >
      <div class={css.pbLeft}>
        <button
          type='button'
          class={`${css.iconBtn} ${css.mobileListBtn}`}
          data-action='open-list'
          aria-label='Open threads list'
        >
          <Icon
            name='list-bullets'
            size={17}
          />
        </button>

        <button
          type='button'
          class={`${css.iconBtn} ${css.zenDesktop}`}
          id='fr-zen-btn'
          aria-pressed='false'
          title='Focus mode (F)'
          aria-label='Toggle focus mode'
        >
          <Icon
            name='sidebar-simple'
            size={16}
          />
        </button>

        <div class={css.pbTitleStack}>
          <span
            class={parentCss.pbCrumb}
            id='fr-pane-crumb'
          >
            {getChannelLabel(thread.channel)} · {thread.num}
          </span>
          <span
            class={parentCss.pbLiveTitle}
            id='fr-pane-live-title'
          >
            {thread.title}
          </span>
        </div>

        <span
          class={
            thread.solved
              ? `${parentCss.pbStatus} ${parentCss.solved}`
              : parentCss.pbStatus
          }
          id='fr-pane-status'
        >
          {thread.solved ? 'Solved' : 'Open'}
        </span>
      </div>

      <div class={css.pbRight}>
        <button
          type='button'
          class={css.jumpBtn}
          id='fr-jump-solution'
          hidden={!thread.solved}
          title='Jump to accepted answer (H)'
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
        >
          <Icon
            name='plus'
            size={14}
          />
          <span>New thread</span>
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='fr-watch-btn'
          aria-pressed='true'
          title='Watching thread'
          aria-label='Watch thread'
        >
          <Icon
            name='bell'
            weight='fill'
            size={15}
          />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='fr-bookmark-btn'
          aria-pressed={thread.saved ? 'true' : 'false'}
          title='Bookmark thread'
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
        >
          <Icon
            name='link'
            size={15}
          />
        </button>

        <button
          type='button'
          class={css.iconBtn}
          id='fr-context-btn'
          aria-pressed='true'
          title='Toggle context panel'
          aria-label='Toggle thread context panel'
        >
          <Icon
            name='compass'
            size={16}
          />
        </button>
      </div>

      <div
        class={css.readProgress}
        id='fr-read-progress'
        aria-hidden='true'
      />
    </header>
  )
}
