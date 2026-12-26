import { Icon } from '#ui'
import { CHANNELS } from '../data.ts'
import {
  collectParticipants,
  countReplies,
  getChannelLabel,
  getKindIcon
} from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
import type { ForumThread } from '../data.ts'

function ThreadQueueRow({
  thread,
  active
}: {
  thread: ForumThread
  active: boolean
}) {
  const participants = collectParticipants(thread)
  const replyCount = countReplies(thread.replies)
  const statusLabel = thread.solved
    ? 'Solved'
    : thread.kind === 'rfc'
      ? 'Review'
      : 'Open'

  return (
    <button
      type='button'
      class={parentCss.qRow}
      data-thread-id={thread.id}
      data-channel={thread.channel}
      data-kind={thread.kind}
      data-solved={thread.solved ? 'true' : 'false'}
      data-unread={thread.unread ? 'true' : 'false'}
      data-saved={thread.saved ? 'true' : 'false'}
      data-active={active ? 'true' : 'false'}
    >
      <div class={parentCss.qTop}>
        <span class={`${parentCss.qKind} ${parentCss[thread.kind] ?? ''}`}>
          <Icon
            name={getKindIcon(thread.kind)}
            size={12}
          />
          <span>{thread.num}</span>
        </span>
        {thread.pinned ? (
          <span
            class={css.qPin}
            title='Pinned thread'
          >
            <Icon
              name='push-pin-simple'
              weight='fill'
              size={11}
            />
          </span>
        ) : null}
        {thread.unread ? (
          <span
            class={css.qUnreadDot}
            title='Unread'
          />
        ) : null}
        <time class={parentCss.qTime}>{thread.time}</time>
      </div>

      <strong class={parentCss.qTitle}>{thread.title}</strong>
      <p class={parentCss.qPreview}>{thread.preview}</p>

      <div class={parentCss.qFoot}>
        <div
          class={parentCss.qStack}
          aria-hidden='true'
        >
          {participants.slice(0, 3).map(({ member }) => (
            <img
              src={member.avatar}
              alt=''
              class={member.illustrated ? parentCss.illus : undefined}
            />
          ))}
        </div>
        <span class={parentCss.qChannel}>
          {getChannelLabel(thread.channel)}
        </span>
        <span class={parentCss.qSpacer} />
        {thread.solved ? (
          <span
            class={css.qSolved}
            title={statusLabel}
          >
            <Icon
              name='check-circle'
              weight='fill'
              size={12}
            />
          </span>
        ) : null}
        <span
          class={parentCss.qStat}
          title='Votes'
        >
          <Icon
            name='caret-up'
            weight='fill'
            size={10}
          />
          {thread.votes}
        </span>
        <span
          class={parentCss.qStat}
          title='Replies'
          data-reply-count={thread.id}
        >
          <Icon
            name='chat-circle'
            size={11}
          />
          {replyCount}
        </span>
      </div>
    </button>
  )
}

export function ThreadList({
  threads,
  unreadTotal
}: {
  threads: ForumThread[]
  unreadTotal: number
}) {
  return (
    <aside
      class={parentCss.listPane}
      id='fr-list-pane'
      aria-label='Threads queue'
    >
      <header class={css.listHead}>
        <div class={css.lhCopy}>
          <h2 id='fr-list-heading'>Discussions</h2>
          <span
            class={css.listCount}
            id='fr-list-count'
          >
            {threads.length}
          </span>
        </div>
        <div class={css.lhActions}>
          <button
            type='button'
            class={css.sortCycle}
            id='fr-queue-sort'
            title='Sort queue'
            aria-label='Sort threads'
          >
            <Icon
              name='sliders-horizontal'
              size={14}
            />
            <span id='fr-queue-sort-label'>Active</span>
          </button>
          <button
            type='button'
            class={parentCss.drawerClose}
            data-action='close-list'
            aria-label='Close threads drawer'
          >
            <Icon
              name='x'
              size={16}
            />
          </button>
        </div>
      </header>

      <div
        class={css.channels}
        role='tablist'
        aria-label='Channels'
      >
        {CHANNELS.map((ch) => (
          <button
            type='button'
            class={css.chBtn}
            role='tab'
            data-channel-filter={ch.id}
            aria-selected={ch.id === 'all' ? 'true' : 'false'}
          >
            {ch.label}
          </button>
        ))}
      </div>

      <div class={css.listControls}>
        <div class={css.search}>
          <Icon
            name='magnifying-glass'
            size={13}
          />
          <input
            id='fr-filter-input'
            type='search'
            placeholder='Filter title, #num, @author…'
            aria-label='Filter threads'
          />
        </div>

        <div
          class={css.statusTabs}
          id='fr-status-tabs'
          role='tablist'
          aria-label='Status filter'
        >
          <span
            class={parentCss.tabGlider}
            id='fr-tab-glider'
            aria-hidden='true'
          />
          <button
            type='button'
            class={css.stBtn}
            data-list-filter='all'
            data-active='true'
          >
            All
          </button>
          <button
            type='button'
            class={css.stBtn}
            data-list-filter='unread'
          >
            Unread{unreadTotal > 0 ? ` (${unreadTotal})` : ''}
          </button>
          <button
            type='button'
            class={css.stBtn}
            data-list-filter='solved'
          >
            Solved
          </button>
          <button
            type='button'
            class={css.stBtn}
            data-list-filter='saved'
          >
            Saved
          </button>
        </div>
      </div>

      <div
        class={parentCss.queue}
        id='fr-queue'
      >
        {threads.map((thread, idx) => (
          <ThreadQueueRow
            thread={thread}
            active={idx === 0}
          />
        ))}
      </div>

      <div
        class={css.listEmpty}
        id='fr-list-empty'
        hidden
      >
        <Icon
          name='tray'
          size={22}
        />
        <p>No threads match this filter.</p>
        <button
          type='button'
          class={css.resetBtn}
          id='fr-reset-filters'
        >
          Reset filters
        </button>
      </div>
    </aside>
  )
}
