import { getContext } from '#context'

import { CommandPalette } from '#sense'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import { AltPopover } from './AltPopover/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { NewThreadDialog } from './NewThreadDialog/index.tsx'
import { OP } from './OP/index.tsx'
import { ReactionPickerPopover } from './ReactionPickerPopover/index.tsx'
import {
  ReadingBarHeader,
  ReadingProgress
} from './ReadingBar/index.tsx'
import { ReplyList } from './Reply/index.tsx'
import * as css from './style.css'

export function ForumLayout() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const sp = new URL(ctx.request.url).searchParams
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
        data-page='thread'
        data-thread-id={threadId}
        data-route-thread='true'
        data-channel={channel}
        data-status={status}
        data-sort={sort}
        data-tag={tag}
        data-author={author}
        onload={browser.setupForum}
      >
        <Window
          scroll='none'
          header={<ReadingBarHeader />}
          context={<ContextPane />}
        >
          <div class={css.stageColumn}>
            <ReadingProgress />

            <div
              class={css.threadScroll}
              id={`fr-thread-scroll-${threadId}`}
              data-thread-scroll=''
              onscroll={browser.syncThreadScroll}
            >
              <div
                class={css.readingColumn}
                id='fr-reading-column'
              >
                <OP />
                <ReplyList />
                <Composer />
              </div>
            </div>
          </div>
        </Window>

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
        <ReactionPickerPopover />
        <AltPopover />
      </div>
    </Shell>
  )
}
