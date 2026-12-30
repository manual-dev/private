import { getRequestUrl } from '#context'
import { Icon } from '#ui'

import { Window, WindowHeader } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as css from './style.css'
import { ThreadRow } from './ThreadRow/index.tsx'

import type {
  ForumSort,
  ForumStatusFilter,
  ThreadListQuery
} from './api.ts'

const VALID_STATUSES = new Set<ForumStatusFilter>([
  'all',
  'unread',
  'solved',
  'saved'
])
const VALID_SORTS = new Set<ForumSort>(['active', 'top', 'new'])

const SORTS: { id: ForumSort; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'top', label: 'Top' },
  { id: 'new', label: 'New' }
]

function parseQuery(): ThreadListQuery {
  const sp = getRequestUrl().searchParams
  const rawStatus = sp.get('status') ?? 'all'
  const rawSort = sp.get('sort') ?? 'active'
  return {
    channel: (sp.get('channel') ?? 'all').trim() || 'all',
    status: VALID_STATUSES.has(rawStatus as ForumStatusFilter)
      ? (rawStatus as ForumStatusFilter)
      : 'all',
    sort: VALID_SORTS.has(rawSort as ForumSort)
      ? (rawSort as ForumSort)
      : 'active',
    q: (sp.get('q') ?? '').trim(),
    tag: (sp.get('tag') ?? '').trim(),
    author: (sp.get('author') ?? '').trim()
  }
}

function buildHref(
  query: ThreadListQuery,
  overrides: Partial<ThreadListQuery> = {},
  basePath = '/forum'
): string {
  const next = { ...query, ...overrides }
  const sp = new URLSearchParams()
  if (next.channel && next.channel !== 'all') {
    sp.set('channel', next.channel)
  }
  if (next.status && next.status !== 'all') {
    sp.set('status', next.status)
  }
  if (next.sort && next.sort !== 'active') {
    sp.set('sort', next.sort)
  }
  if (next.q) {
    sp.set('q', next.q)
  }
  if (next.tag) {
    sp.set('tag', next.tag)
  }
  if (next.author) {
    sp.set('author', next.author)
  }
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export async function ThreadList({
  headerActions
}: {
  headerActions?: unknown
}) {
  const query = parseQuery()
  const { heading, channels, unreadTotal, topics, activeAuthorName } =
    await api.getForumTopicListData(query)
  const channelLabels = new Map(
    channels.map((ch) => [ch.id, ch.label])
  )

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
    activeFilters.push(`Author: ${activeAuthorName ?? query.author}`)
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
          <span
            class={css.listCount}
            id='fr-list-count'
          >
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
            <div
              class={css.filterBar}
              id='fr-filter-bar'
            >
              <span id='fr-filter-summary'>
                Filtered by:{' '}
                <strong>{activeFilters.join(' · ')}</strong>
              </span>
              <a
                href='/forum'
                class={css.clearFilters}
                id='fr-clear-filters'
              >
                Clear filters
              </a>
            </div>
          ) : null}

          <div class={css.toolbar}>
            <div class={css.topRow}>
              <nav
                class={css.channels}
                aria-label='Channels'
              >
                {channels.map((ch) => (
                  <a
                    href={buildHref(query, {
                      channel: ch.id,
                      author: '',
                      tag: ''
                    })}
                    class={css.chBtn}
                    data-channel-filter={ch.id}
                    aria-selected={
                      ch.id === query.channel ? 'true' : 'false'
                    }
                    aria-current={
                      ch.id === query.channel ? 'page' : undefined
                    }
                  >
                    {ch.label}
                  </a>
                ))}
              </nav>

              <form
                class={css.search}
                method='get'
                action='/forum'
              >
                {query.channel && query.channel !== 'all' ? (
                  <input
                    type='hidden'
                    name='channel'
                    value={query.channel}
                  />
                ) : null}
                {query.status && query.status !== 'all' ? (
                  <input
                    type='hidden'
                    name='status'
                    value={query.status}
                  />
                ) : null}
                {query.sort && query.sort !== 'active' ? (
                  <input
                    type='hidden'
                    name='sort'
                    value={query.sort}
                  />
                ) : null}
                {query.tag ? (
                  <input
                    type='hidden'
                    name='tag'
                    value={query.tag}
                  />
                ) : null}
                {query.author ? (
                  <input
                    type='hidden'
                    name='author'
                    value={query.author}
                  />
                ) : null}
                <Icon
                  name='magnifying-glass'
                  size={12}
                />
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
                    href={buildHref(query, { status: st.id })}
                    class={css.stBtn}
                    data-list-filter={st.id}
                    data-active={
                      query.status === st.id ? 'true' : undefined
                    }
                    aria-current={
                      query.status === st.id ? 'page' : undefined
                    }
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
                    href={buildHref(query, { sort: s.id })}
                    class={css.sortBtn}
                    data-sort-filter={s.id}
                    data-active={
                      query.sort === s.id ? 'true' : undefined
                    }
                    aria-current={
                      query.sort === s.id ? 'page' : undefined
                    }
                  >
                    {s.label}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div
            class={css.queueCard}
            id='fr-queue'
            hidden={topics.length === 0}
          >
            {topics.map((topic) => (
              <ThreadRow
                topic={topic}
                channelLabel={
                  channelLabels.get(topic.channel) ?? topic.channel
                }
                href={buildHref(
                  query,
                  {},
                  `/forum/${encodeURIComponent(topic.id)}`
                )}
              />
            ))}
          </div>

          <div
            class={css.listEmpty}
            id='fr-list-empty'
            hidden={topics.length > 0}
          >
            <Icon
              name='tray'
              size={24}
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
        </div>
      </div>
    </Window>
  )
}
