import { getRequestUrl } from '#context'

import { CommandPalette } from '#sense'
import Shell from '../Shell/index.tsx'
import * as browser from './browser.ts'
import {
  NewThreadDialog,
  NewThreadTrigger
} from './NewThreadDialog/index.tsx'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'

export const route = '/forum'

export function ForumView() {
  const sp = getRequestUrl().searchParams
  const channel = (sp.get('channel') ?? 'all').trim() || 'all'
  const status = sp.get('status') ?? 'all'
  const sort = sp.get('sort') ?? 'active'
  const tag = (sp.get('tag') ?? '').trim()
  const author = (sp.get('author') ?? '').trim()

  return (
    <Shell>
      <div
        class={css.root}
        id='forum'
        data-page='topics'
        data-channel={channel}
        data-status={status}
        data-sort={sort}
        data-tag={tag}
        data-author={author}
        onload={browser.setupForum}
      >
        <ThreadList headerActions={<NewThreadTrigger />} />
        <NewThreadDialog />
        <CommandPalette
          id='fr-palette'
          label='Command palette'
          placeholder='Jump to thread, channel, action, or audio…'
          openEvent='forum:open-palette'
          items={[
            {
              id: 'new-thread',
              label: 'New thread',
              hint: 'N',
              event: 'forum:open-new-thread'
            },
            {
              id: 'jump-solution',
              label: 'Jump to accepted answer',
              hint: 'H',
              event: 'forum:jump-solution'
            },
            {
              id: 'toggle-player',
              label: 'Play / Pause audio',
              hint: 'Space',
              action: 'toggle-player'
            },
            {
              id: 'themes',
              label: 'Appearance & themes',
              hint: 'T',
              href: '/themes'
            }
          ]}
        />
      </div>
    </Shell>
  )
}

export default ForumView
