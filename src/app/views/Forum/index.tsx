import { getContext } from '#context'

import Shell from '../Shell/index.tsx'
import * as browser from './browser.ts'
import { CommandPalette } from './CommandPalette/index.tsx'
import { NewThreadDialog, NewThreadTrigger } from './NewThreadDialog/index.tsx'
import * as css from './style.css'
import { ThreadList } from './ThreadList/index.tsx'

export const route = '/forum'

export function ForumView() {
  const sp = new URL(getContext().request.url).searchParams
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
        <CommandPalette />
      </div>
    </Shell>
  )
}

export default ForumView
