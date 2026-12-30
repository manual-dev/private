import { getContext } from '#context'
import { getSession, idStr, surql } from '#database'
import type { RecordId } from '#database'
import { Lightbox } from '#sense'
import Shell from '../Shell/index.tsx'
import { Window } from '../Window/index.tsx'
import * as browser from './browser.ts'
import { Composer } from './Composer/index.tsx'
import { ContextPane } from './ContextPane/index.tsx'
import { CreateChannelDialog } from './CreateChannelDialog/index.tsx'
import { CreatePollDialog } from './CreatePollDialog/index.tsx'
import { EmojiPopover } from './EmojiPopover/index.tsx'
import { MessageStream } from './Message/index.tsx'
import { NavPane } from './NavPane/index.tsx'
import { StageBarHeader, StageBarStrips } from './StageBar/index.tsx'
import * as css from './style.css'

type ChatFilter = 'all' | 'unread' | 'mentions' | 'saved'
type ChatPanel = 'thread' | 'decisions' | 'files' | 'people'

const VALID_FILTERS = new Set<ChatFilter>([
  'all',
  'unread',
  'mentions',
  'saved'
])
const VALID_PANELS = new Set<ChatPanel>([
  'thread',
  'decisions',
  'files',
  'people'
])

function parseQuery(urlString: string) {
  const sp = new URL(urlString).searchParams
  const rawFilter = sp.get('filter') ?? 'all'
  const rawPanel = sp.get('panel') ?? 'thread'

  return {
    filter: VALID_FILTERS.has(rawFilter as ChatFilter)
      ? (rawFilter as ChatFilter)
      : ('all' as ChatFilter),
    panel: VALID_PANELS.has(rawPanel as ChatPanel)
      ? (rawPanel as ChatPanel)
      : ('thread' as ChatPanel),
    thread: (sp.get('thread') ?? '').trim(),
    q: (sp.get('q') ?? '').trim(),
    msgq: (sp.get('msgq') ?? '').trim(),
    density:
      sp.get('density') === 'compact'
        ? ('compact' as const)
        : ('balanced' as const)
  }
}

async function resolveDefaultConvId(): Promise<string> {
  const db = await getSession()
  const [rows] = await db
    .query<[Array<{ id: RecordId }>]>(surql`
      SELECT id FROM chat_channel ORDER BY sort_order ASC LIMIT 1
    `)
    .collect()
  return rows?.[0] ? idStr(rows[0].id) : 'general'
}

export async function ChatLayout({ convId }: { convId?: string }) {
  const ctx = getContext()
  const query = parseQuery(ctx.request.url)
  const resolvedId = convId ?? (await resolveDefaultConvId())

  return (
    <Shell>
      <div
        class={css.root}
        id='chat'
        data-conv-id={resolvedId}
        data-route-conv='true'
        data-nav-filter={query.filter}
        data-nav-q={query.q}
        data-ctx-tab={query.panel}
        data-thread-id={query.thread}
        data-huddle='false'
        data-density={query.density}
        onload={browser.setupChat}
      >
        <Window
          scroll='none'
          sidebar={
            <NavPane
              convId={resolvedId}
              query={query}
            />
          }
          header={
            <StageBarHeader
              convId={resolvedId}
              query={query}
            />
          }
          context={
            <ContextPane
              convId={resolvedId}
              query={query}
            />
          }
        >
          <div class={css.stageColumn}>
            <div class={css.stageStrips}>
              <StageBarStrips
                convId={resolvedId}
                query={query}
              />
            </div>

            <MessageStream
              convId={resolvedId}
              query={query}
            />
            <Composer convId={resolvedId} />
          </div>
        </Window>

        <EmojiPopover />
        <CreateChannelDialog />
        <CreatePollDialog convId={resolvedId} />
        <Lightbox
          id='ch-lightbox'
          label='Image preview'
          openEvent='chat:open-lightbox'
        />
      </div>
    </Shell>
  )
}
