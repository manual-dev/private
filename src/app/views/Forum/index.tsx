import { Icon } from '#ui'
import Shell from '../Shell/index.tsx'
import * as browser from './browser.ts'
import { openNewThreadModal } from './Overlays/browser.ts'
import { Overlays } from './Overlays/index.tsx'
import { parseForumQuery } from './href.ts'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'
import * as listCss from './ThreadList/style.css'

export const route = '/forum'

export function ForumView() {
  const query = parseForumQuery()

  const headerActions = (
    <button
      type='button'
      class={listCss.newBtn}
      data-action='new-thread'
      title='New thread (N)'
      aria-label='New thread'
      onclick={openNewThreadModal}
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
        <ThreadList headerActions={headerActions} />
        <Overlays />
      </div>
    </Shell>
  )
}

export default ForumView
