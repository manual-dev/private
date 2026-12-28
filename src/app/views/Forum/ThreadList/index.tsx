import { Icon } from '#ui'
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
  getKindIcon,
  getKindLabel
} from '../shared.tsx'
import * as browser from './browser.ts'
import { CHANNELS } from './data.ts'
import * as css from './style.css'
import type { ForumThread } from '../types.ts'

function TopicRow({
  thread,
  query
}: {
  thread: ForumThread
  query: ForumQueryState
}) {
  const participants = collectParticipants(thread)
  const author = MEMBERS[thread.authorId]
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
      onclick={browser.rememberTopicClick}
    >
      <div class={css.qMain}>
        <div class={css.qTop}>
          <span class={css.qKind} data-kind={thread.kind}>
            <Icon name={getKindIcon(thread.kind)} size={12} />
            <span>{getKindLabel(thread.kind)}</span>
            <span class={css.qNum}>{thread.num}</span>
          </span>
          <span class={css.qDotSep} aria-hidden='true'>·</span>
          <span class={css.qChannel}>
            {getChannelLabel(thread.channel)}
          </span>
          {thread.pinned ? (
            <span class={css.qPin} title='Pinned thread'>
              <Icon name='push-pin-simple' weight='fill' size={11} />
              <span>Pinned</span>
            </span>
          ) : null}
          {thread.unread ? (
            <span class={css.qUnreadDot} title='Unread' />
          ) : null}
          <time class={css.qTime}>{thread.time}</time>
        </div>

        <strong class={css.qTitle}>{thread.title}</strong>
        <p class={css.qPreview}>{thread.preview}</p>

        <div class={css.qFoot}>
          <div class={css.qStack} aria-hidden='true'>
            {participants.slice(0, 4).map(({ member }) => (
              <img
                src={member.avatar}
                alt=''
                data-illus={member.illustrated ? 'true' : 'false'}
              />
            ))}
          </div>
          {author ? (
            <span class={css.qAuthor}>{author.name}</span>
          ) : null}
          {thread.tags.slice(0, 3).map((tag) => (
            <span class={css.qTag}>#{tag}</span>
          ))}
        </div>
      </div>

      <div class={css.qMetaCol}>
        {thread.solved ? (
          <span class={css.qSolved} title={statusLabel}>
            <Icon name='check-circle' weight='fill' size={13} />
            <span>Solved</span>
          </span>
        ) : null}
        <div class={css.qStats}>
          <span class={css.qStat} title='Votes'>
            <Icon name='caret-up' weight='fill' size={11} />
            <span>{thread.votes}</span>
          </span>
          <span
            class={css.qStat}
            title='Replies'
            data-reply-count={thread.id}
          >
            <Icon name='chat-circle' size={12} />
            <span>{replyCount}</span>
          </span>
        </div>
      </div>
    </a>
  )
}

const SORTS: { id: ForumSort; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'top', label: 'Top' },
  { id: 'new', label: 'New' }
]

export function ThreadList({
  threads,
  unreadTotal,
  query
}: {
  threads: ForumThread[]
  unreadTotal: number
  query: ForumQueryState
}) {
  const statuses: { id: ForumStatusFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    {
      id: 'unread',
      label: unreadTotal > 0 ? `Unread (${unreadTotal})` : 'Unread'
    },
    { id: 'solved', label: 'Solved' },
    { id: 'saved', label: 'Saved' }
  ]

  const activeFilters: string[] = []
  if (query.author) {
    activeFilters.push(`Author: ${MEMBERS[query.author]?.name ?? query.author}`)
  }
  if (query.tag) {
    activeFilters.push(`Tag: #${query.tag}`)
  }
  if (query.q) {
    activeFilters.push(`Search: “${query.q}”`)
  }

  return (
    <div
      class={css.page}
      id='fr-topics-page'
      onload={browser.setupTopicsPage}
    >
      <div class={css.pageInner}>
        {activeFilters.length > 0 ? (
          <div class={css.filterBar} id='fr-filter-bar'>
            <span id='fr-filter-summary'>
              Filtered by: <strong>{activeFilters.join(' · ')}</strong>
            </span>
            <a href='/forum' class={css.clearFilters} id='fr-clear-filters'>
              Clear filters
            </a>
          </div>
        ) : null}

        <div class={css.toolbar}>
          <div class={css.topRow}>
            <nav class={css.channels} aria-label='Channels'>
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

            <div class={css.search}>
              <Icon name='magnifying-glass' size={12} />
              <input
                id='fr-filter-input'
                type='search'
                value={query.q}
                placeholder='Filter…'
                aria-label='Filter topics'
                oninput={browser.filterThreads}
                onkeydown={browser.handleSearchKeydown}
              />
            </div>
          </div>

          <div class={css.listControls}>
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

            <nav
              class={css.sortTabs}
              id='fr-queue-sort'
              aria-label='Sort topics'
            >
              {SORTS.map((s) => (
                <a
                  href={buildForumHref(query, { sort: s.id })}
                  class={css.sortBtn}
                  data-sort-filter={s.id}
                  data-active={query.sort === s.id ? 'true' : undefined}
                  aria-current={query.sort === s.id ? 'page' : undefined}
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div class={css.queueCard} id='fr-queue' hidden={threads.length === 0}>
          {threads.map((thread) => (
            <TopicRow thread={thread} query={query} />
          ))}
        </div>

        <div
          class={css.listEmpty}
          id='fr-list-empty'
          hidden={threads.length > 0}
        >
          <Icon name='tray' size={24} />
          <p>No threads match this filter.</p>
          <a href='/forum' class={css.resetBtn} id='fr-reset-filters'>
            Reset filters
          </a>
        </div>
      </div>
    </div>
  )
}
