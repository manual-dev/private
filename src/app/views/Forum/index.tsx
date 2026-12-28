import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import { Window, WindowHeader } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Overlays } from './Overlays/index.tsx'
import { parseForumQuery } from './query.ts'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'
import { getTopicListData } from './ThreadList/queries.ts'
import * as listCss from './ThreadList/style.css'

export const route = '/forum'

export async function ForumView() {
  const query = parseForumQuery()
  const meta = await getTopicListData(query)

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
              title={meta.heading}
              titleId='fr-list-heading'
              actions={headerActions}
            >
              <span class={listCss.listCount} id='fr-list-count'>
                {meta.topics.length}
              </span>
            </WindowHeader>
          }
        >
          <ThreadList query={query} />
        </Window>

        <Overlays />
      </div>
    </Shell>
  )
}

export default ForumView
