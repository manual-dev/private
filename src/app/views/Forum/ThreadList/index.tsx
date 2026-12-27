import { Icon } from '#ui'
import { WindowSidebar } from '../../Window/index.tsx'
import { MEMBERS } from '../ContextPane/data.ts'
import {
  buildForumHref,
  forumThreadHref,
  type ForumQueryState,
  type ForumSort,
  type ForumStatusFilter
} from '../query.ts'
import {
  collectParticipants,
  countReplies,
  getChannelLabel,
  getKindIcon
} from '../shared.tsx'
import * as browser from './browser.ts'
import { CHANNELS } from './data.ts'
import * as css from './style.css'
import type { ForumThread } from '../types.ts'

const NEXT_SORT: Record<ForumSort, ForumSort> = {
  active: 'top',
  top: 'new',
  new: 'active'
}

const SORT_LABEL: Record<ForumSort, string> = {
  active: 'Active',
  top: 'Top',
  new: 'New'
}

function ThreadQueueRow({
  thread,
  active,
  query
}: {
  thread: ForumThread
  active: boolean
  query: ForumQueryState
}) {
  const participants = collectParticipants(thread)
  const replyCount = countReplies(thread.replies)
  const statusLabel = thread.solved
    ? 'Solved'
    : thread.kind === 'rfc'
      ? 'Review'
      : 'Open'

  return (
    <a
      href={forumThreadHref(thread.id, query)}
      class={css.qRow}
      data-thread-id={thread.id}
      data-channel={thread.channel}
      data-kind={thread.kind}
      data-solved={thread.solved ? 'true' : 'false'}
      data-unread={thread.unread ? 'true' : 'false'}
      data-saved={thread.saved ? 'true' : 'false'}
      data-active={active ? 'true' : 'false'}
      aria-current={active ? 'page' : undefined}
    >
      <div class={css.qTop}>
        <div class={css.qTopLeft}>
          <span class={css.qKind} data-kind={thread.kind}>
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
        </div>
        <time class={css.qTime}>{thread.time}</time>
      </div>

      <strong class={css.qTitle}>{thread.title}</strong>
      <p class={css.qPreview}>{thread.preview}</p>

      <div class={css.qFoot}>
        <div
          class={css.qStack}
          aria-hidden='true'
        >
          {participants.slice(0, 3).map(({ member }) => (
            <img
              src={member.avatar}
              alt=''
              data-illus={member.illustrated ? 'true' : 'false'}
            />
          ))}
        </div>
        <span class={css.qChannel}>
          {getChannelLabel(thread.channel)}
        </span>
        <span class={css.qSpacer} />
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
          class={css.qStat}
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
          class={css.qStat}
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
    </a>
  )
}

export function ThreadList({
  threads,
  unreadTotal,
  activeThreadId,
  query
}: {
  threads: ForumThread[]
  unreadTotal: number
  activeThreadId: string
  query: ForumQueryState
}) {
  const nextSort = NEXT_SORT[query.sort]
  const statuses: { id: ForumStatusFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    {
      id: 'unread',
      label: unreadTotal > 0 ? `Unread (${unreadTotal})` : 'Unread'
    },
    { id: 'solved', label: 'Solved' },
    { id: 'saved', label: 'Saved' }
  ]

  const headActions = (
    <a
      href={buildForumHref(query, { sort: nextSort })}
      class={css.sortCycle}
      id='fr-queue-sort'
      title='Sort queue'
      aria-label={`Sort threads (${SORT_LABEL[query.sort]})`}
    >
      <Icon
        name='sliders-horizontal'
        size={14}
      />
      <span id='fr-queue-sort-label'>{SORT_LABEL[query.sort]}</span>
    </a>
  )

  const controls = (
    <>
      <nav
        class={css.channels}
        aria-label='Channels'
      >
        {CHANNELS.map((ch) => (
          <a
            href={buildForumHref(query, {
              channel: ch.id,
              author: '',
              tag: ''
            })}
            class={css.chBtn}
            data-channel-filter={ch.id}
            aria-selected={ch.id === query.channel ? 'true' : 'false'}
            aria-current={ch.id === query.channel ? 'page' : undefined}
          >
            {ch.label}
          </a>
        ))}
      </nav>

      <div class={css.listControls}>
        <div class={css.search}>
          <Icon
            name='magnifying-glass'
            size={13}
          />
          <input
            id='fr-filter-input'
            type='search'
            value={query.q}
            placeholder='Filter title, #num, @author…'
            aria-label='Filter threads'
            oninput={browser.filterThreads}
            onkeydown={browser.handleSearchKeydown}
          />
        </div>

        <nav
          class={css.statusTabs}
          id='fr-status-tabs'
          aria-label='Status filter'
        >
          {statuses.map((st) => (
            <a
              href={buildForumHref(query, { status: st.id })}
              class={css.stBtn}
              data-list-filter={st.id}
              data-active={query.status === st.id ? 'true' : undefined}
              aria-current={query.status === st.id ? 'page' : undefined}
            >
              {st.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  )

  const heading = query.author
    ? (MEMBERS[query.author]?.name ?? 'Author')
    : query.tag
      ? `#${query.tag}`
      : query.channel !== 'all'
        ? getChannelLabel(query.channel)
        : 'Discussions'

  return (
    <WindowSidebar
      label='Threads queue'
      title={heading}
      titleId='fr-list-heading'
      count={threads.length}
      countId='fr-list-count'
      headActions={headActions}
      controls={controls}
      flush
    >
      <div
        class={css.queue}
        id='fr-queue'
      >
        {threads.map((thread) => (
          <ThreadQueueRow
            thread={thread}
            active={thread.id === activeThreadId}
            query={query}
          />
        ))}
      </div>

      <div
        class={css.listEmpty}
        id='fr-list-empty'
        hidden={threads.length > 0}
      >
        <Icon
          name='tray'
          size={22}
        />
        <p>No threads match this filter.</p>
        <a
          href='/forum'
          class={css.resetBtn}
          id='fr-reset-filters'
        >
          Reset filters
        </a>
      </div>
    </WindowSidebar>
  )
}
