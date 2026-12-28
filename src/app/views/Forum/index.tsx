import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowHeader } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { MEMBERS } from './ContextPane/data.ts'
import { filterForumThreads } from './layout.tsx'
import { Overlays } from './Overlays/index.tsx'
import { parseForumQuery } from './query.ts'
import { getChannelLabel } from './shared.tsx'
import * as css from './style.css'
import { INITIAL_THREADS } from './threads.ts'
import { ThreadList } from './ThreadList/index.tsx'
import * as listCss from './ThreadList/style.css'

export const route = '/forum'

export function ForumView() {
  const query = parseForumQuery()
  const filteredThreads = filterForumThreads(INITIAL_THREADS, query)
  const unreadTotal = INITIAL_THREADS.filter((t) => t.unread).length

  const heading = query.author
    ? (MEMBERS[query.author]?.name ?? 'Author')
    : query.tag
      ? `#${query.tag}`
      : query.channel !== 'all'
        ? getChannelLabel(query.channel)
        : 'Discussions'

  const headerActions = (
    <button
      type='button'
      class={listCss.newBtn}
      data-action='new-thread'
      title='New thread (N)'
      aria-label='New thread'
      onclick={browser.openNewThread}
    >
      <Icon name='plus' size={14} />
      <span>New thread</span>
    </button>
  )

  return (
    <Shell>
      <div
        class={css.root}
        id='forum'
        data-page='topics'
        data-channel={query.channel}
        data-status={query.status}
        data-sort={query.sort}
        data-tag={query.tag}
        data-author={query.author}
        onload={browser.setupForum}
      >
        <Window
          scroll='auto'
          header={
            <WindowHeader
              title={heading}
              titleId='fr-list-heading'
              actions={headerActions}
            >
              <span class={listCss.listCount} id='fr-list-count'>
                {filteredThreads.length}
              </span>
            </WindowHeader>
          }
        >
          <ThreadList
            threads={filteredThreads}
            unreadTotal={unreadTotal}
            query={query}
          />
        </Window>

        <Overlays threads={INITIAL_THREADS} />
      </div>
    </Shell>
  )
}

export default ForumView
