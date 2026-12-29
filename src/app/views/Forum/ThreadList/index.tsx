import { Icon } from '#ui'
import { Window, WindowHeader } from '../../Window/index.tsx'
import {
  buildForumHref,
  forumThreadHref,
  parseForumQuery,
  type ForumQueryState,
  type ForumSort,
  type ForumStatusFilter
} from '../href.ts'
import { getKindIcon, getKindLabel } from '../shared.tsx'
import { getForumTopicListData, type ForumTopicListItem } from './api.ts'
import * as css from './style.css'

const SORTS: { id: ForumSort; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'top', label: 'Top' },
  { id: 'new', label: 'New' }
]

function TopicRow({
  topic,
  channelLabel,
  query
}: {
  topic: ForumTopicListItem
  channelLabel: string
  query: ForumQueryState
}) {
  const statusLabel = topic.solved
    ? 'Solved'
    : topic.kind === 'rfc'
      ? 'Review'
      : 'Open'

  return (
    <a
      href={forumThreadHref(topic.id, query)}
      class={css.qRow}
      data-thread-id={topic.id}
      data-channel={topic.channel}
      data-kind={topic.kind}
      data-solved={topic.solved ? 'true' : 'false'}
      data-unread={topic.unread ? 'true' : 'false'}
      data-saved={topic.saved ? 'true' : 'false'}
    >
      <div class={css.qMain}>
        <div class={css.qTop}>
          <span class={css.qKind} data-kind={topic.kind}>
            <Icon name={getKindIcon(topic.kind)} size={12} />
            <span>{getKindLabel(topic.kind)}</span>
            <span class={css.qNum}>{topic.num}</span>
          </span>
          <span class={css.qDotSep} aria-hidden='true'>·</span>
          <span class={css.qChannel}>{channelLabel}</span>
          {topic.pinned ? (
            <span class={css.qPin} title='Pinned thread'>
              <Icon name='push-pin-simple' weight='fill' size={11} />
              <span>Pinned</span>
            </span>
          ) : null}
          {topic.unread ? (
            <span class={css.qUnreadDot} title='Unread' />
          ) : null}
          <time class={css.qTime}>{topic.time}</time>
        </div>

        <strong class={css.qTitle}>{topic.title}</strong>
        <p class={css.qPreview}>{topic.preview}</p>

        <div class={css.qFoot}>
          <div class={css.qStack} aria-hidden='true'>
            {topic.participants.slice(0, 4).map((member) => (
              <img
                src={member.avatar}
                alt=''
                data-illus={member.illustrated ? 'true' : 'false'}
              />
            ))}
          </div>
          {topic.author ? (
            <span class={css.qAuthor}>{topic.author.name}</span>
          ) : null}
          {topic.tags.slice(0, 3).map((tag) => (
            <span class={css.qTag}>#{tag}</span>
          ))}
        </div>
      </div>

      <div class={css.qMetaCol}>
        {topic.solved ? (
          <span class={css.qSolved} title={statusLabel}>
            <Icon name='check-circle' weight='fill' size={13} />
            <span>Solved</span>
          </span>
        ) : null}
        <div class={css.qStats}>
          <span class={css.qStat} title='Votes'>
            <Icon name='caret-up' weight='fill' size={11} />
            <span>{topic.votes}</span>
          </span>
          <span
            class={css.qStat}
            title='Replies'
            data-reply-count={topic.id}
          >
            <Icon name='chat-circle' size={12} />
            <span>{topic.replyCount}</span>
          </span>
        </div>
      </div>
    </a>
  )
}

export async function ThreadList({
  headerActions
}: {
  headerActions?: unknown
}) {
  const query = parseForumQuery()
  const { heading, channels, unreadTotal, topics, activeAuthor } =
    await getForumTopicListData(query)
  const channelLabels = new Map(channels.map((ch) => [ch.id, ch.label]))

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
    activeFilters.push(`Author: ${activeAuthor?.name ?? query.author}`)
  }
  if (query.tag) {
    activeFilters.push(`Tag: #${query.tag}`)
  }
  if (query.q) {
    activeFilters.push(`Search: “${query.q}”`)
  }

  return (
    <Window
      scroll='auto'
      header={
        <WindowHeader
          title={heading}
          titleId='fr-list-heading'
          actions={headerActions}
        >
          <span class={css.listCount} id='fr-list-count'>
            {topics.length}
          </span>
        </WindowHeader>
      }
    >
      <div
        class={css.page}
        id='fr-topics-page'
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
              {channels.map((ch) => (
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

            <form class={css.search} method='get' action='/forum'>
              {query.channel && query.channel !== 'all' ? (
                <input type='hidden' name='channel' value={query.channel} />
              ) : null}
              {query.status && query.status !== 'all' ? (
                <input type='hidden' name='status' value={query.status} />
              ) : null}
              {query.sort && query.sort !== 'active' ? (
                <input type='hidden' name='sort' value={query.sort} />
              ) : null}
              {query.tag ? (
                <input type='hidden' name='tag' value={query.tag} />
              ) : null}
              {query.author ? (
                <input type='hidden' name='author' value={query.author} />
              ) : null}
              <Icon name='magnifying-glass' size={12} />
              <input
                id='fr-filter-input'
                name='q'
                type='search'
                value={query.q}
                placeholder='Filter…'
                aria-label='Filter topics'
              />
            </form>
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

        <div class={css.queueCard} id='fr-queue' hidden={topics.length === 0}>
          {topics.map((topic) => (
            <TopicRow
              topic={topic}
              channelLabel={channelLabels.get(topic.channel) ?? topic.channel}
              query={query}
            />
          ))}
        </div>

        <div
          class={css.listEmpty}
          id='fr-list-empty'
          hidden={topics.length > 0}
        >
          <Icon name='tray' size={24} />
          <p>No threads match this filter.</p>
          <a href='/forum' class={css.resetBtn} id='fr-reset-filters'>
            Reset filters
          </a>
          </div>
        </div>
      </div>
    </Window>
  )
}
