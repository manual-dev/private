import { Avatar, Form, Icon } from '#ui'
import { getCurrentUser } from '../../../lib/auth.ts'
import { WindowContext } from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type {
  ContextCodeBlock,
  ContextFile,
  ContextMedia
} from './api.ts'

export interface ContextPaneQuery {
  filter: 'all' | 'unread' | 'mentions' | 'saved'
  panel: 'thread' | 'decisions' | 'files' | 'people'
  thread: string
  q: string
  msgq: string
  density: 'balanced' | 'compact'
}

function getPresenceClass(presence: string): string {
  if (presence === 'Active') {
    return 'active'
  }
  if (presence === 'Deep focus') {
    return 'focus'
  }
  if (presence === 'In a huddle') {
    return 'huddle'
  }
  return 'away'
}

function buildHref(
  convId: string,
  query: ContextPaneQuery,
  overrides: Partial<ContextPaneQuery> = {}
): string {
  const next: ContextPaneQuery = { ...query, ...overrides }
  const sp = new URLSearchParams()

  if (next.filter && next.filter !== 'all') {
    sp.set('filter', next.filter)
  }
  if (next.panel && next.panel !== 'thread') {
    sp.set('panel', next.panel)
  }
  if (next.thread && next.panel === 'thread') {
    sp.set('thread', next.thread)
  }
  if (next.q) {
    sp.set('q', next.q)
  }
  if (next.msgq) {
    sp.set('msgq', next.msgq)
  }
  if (next.density === 'compact') {
    sp.set('density', 'compact')
  }

  const base = `/chat/${encodeURIComponent(convId)}`
  const qs = sp.toString()
  return qs ? `${base}?${qs}` : base
}

export async function ContextPane({
  convId,
  query
}: {
  convId: string
  query: ContextPaneQuery
}) {
  const user = await getCurrentUser()
  const { messages, members, dmByMember } =
    await api.getChatContextPaneData(convId)
  const pinnedMsgs = messages.filter(
    (m) => m.pinned || m.kind === 'decision'
  )
  const activeThreadMsg =
    (query.thread
      ? messages.find((m) => m.id === query.thread)
      : undefined) ?? messages[0]
  const memberList = Object.values(members)
  const threadAuthor =
    (activeThreadMsg
      ? members[activeThreadMsg.authorId]
      : undefined) ?? memberList[0]

  const mediaItems: ContextMedia[] = []
  const fileItems: ContextFile[] = []
  const codeItems: Array<{ id: string; code: ContextCodeBlock }> = []
  for (const m of messages) {
    if (m.media) {
      mediaItems.push(...m.media)
    }
    if (m.file) {
      fileItems.push(m.file)
    }
    if (m.code) {
      codeItems.push({ id: m.id, code: m.code })
    }
  }
  const hasFiles =
    mediaItems.length > 0 ||
    fileItems.length > 0 ||
    codeItems.length > 0

  const tabs = (
    <div
      class={css.ctxTabs}
      role='tablist'
    >
      <a
        href={buildHref(convId, query, { panel: 'thread' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='thread'
        data-active={query.panel === 'thread' ? 'true' : 'false'}
        aria-selected={query.panel === 'thread' ? 'true' : 'false'}
      >
        Thread
      </a>
      <a
        href={buildHref(convId, query, { panel: 'decisions' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='decisions'
        data-active={query.panel === 'decisions' ? 'true' : 'false'}
        aria-selected={query.panel === 'decisions' ? 'true' : 'false'}
      >
        Decisions{' '}
        <span
          class={css.tabNum}
          id='ch-decisions-count'
        >
          {pinnedMsgs.length}
        </span>
      </a>
      <a
        href={buildHref(convId, query, { panel: 'files' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='files'
        data-active={query.panel === 'files' ? 'true' : 'false'}
        aria-selected={query.panel === 'files' ? 'true' : 'false'}
      >
        Files
      </a>
      <a
        href={buildHref(convId, query, { panel: 'people' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='people'
        data-active={query.panel === 'people' ? 'true' : 'false'}
        aria-selected={query.panel === 'people' ? 'true' : 'false'}
      >
        People
      </a>
    </div>
  )

  return (
    <WindowContext
      label='Thread, decisions, files, and people'
      head={tabs}
      flush
    >
      <div
        class={css.ctxView}
        id='ch-ctx-thread'
        hidden={query.panel !== 'thread'}
      >
        <div
          class={css.ctxScroll}
          id='ch-thread-scroll'
        >
          <div
            class={css.threadRoot}
            id='ch-thread-root'
          >
            {activeThreadMsg ? (
              <>
                <div class={css.trHead}>
                  <Avatar
                    src={threadAuthor.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.memberPortrait}
                    data-size='xs'
                    data-illus={
                      threadAuthor.illustrated ? 'true' : 'false'
                    }
                  />
                  <div>
                    <strong>{threadAuthor.name}</strong>
                    <time>{activeThreadMsg.time}</time>
                  </div>
                </div>
                <p>{activeThreadMsg.text}</p>
              </>
            ) : (
              <p class={css.ctxEmpty}>
                Select any message to open a thread.
              </p>
            )}
          </div>

          <div class={css.repliesRule}>
            <span id='ch-thread-reply-label'>
              {activeThreadMsg
                ? `${activeThreadMsg.replies.length} ${activeThreadMsg.replies.length === 1 ? 'reply' : 'replies'}`
                : '0 replies'}
            </span>
          </div>

          <div
            class={css.threadReplies}
            id='ch-thread-replies'
          >
            {activeThreadMsg && activeThreadMsg.replies.length > 0 ? (
              activeThreadMsg.replies.map((rep) => {
                const rm = members[rep.authorId] ?? memberList[0]
                return (
                  <div
                    key={rep.id}
                    class={css.tReply}
                  >
                    <Avatar
                      src={rm.avatar}
                      alt=''
                      referrerPolicy='no-referrer'
                      class={css.memberPortrait}
                      data-size='xs'
                      data-illus={rm.illustrated ? 'true' : 'false'}
                    />
                    <div class={css.trBody}>
                      <div class={css.trMeta}>
                        <strong>{rm.name}</strong>
                        <time>{rep.time}</time>
                      </div>
                      <p>{rep.text}</p>
                      {rep.photo && (
                        <button
                          type='button'
                          class={css.miniPhoto}
                          data-lightbox={rep.photo.url}
                          data-caption={rep.photo.caption}
                        >
                          <img
                            src={rep.photo.url}
                            alt={rep.photo.alt}
                            referrerPolicy='no-referrer'
                          />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            ) : (
              <p class={css.ctxEmpty}>
                No replies yet — start a focused side thread below.
              </p>
            )}
          </div>
        </div>

        {activeThreadMsg ? (
          <Form
            action={api.sendThreadReply}
            class={css.threadComposer}
          >
            <input
              type='hidden'
              name='messageId'
              value={activeThreadMsg.id}
            />
            <textarea
              id='ch-thread-input'
              name='text'
              rows={1}
              placeholder='Reply in thread…'
              aria-label='Reply in thread'
              required
            />
            <div class={css.tcFoot}>
              <span>Enter to reply</span>
              <button
                type='submit'
                class={css.actionPrimary}
                data-size='sm'
                id='ch-thread-send-btn'
              >
                Reply
              </button>
            </div>
          </Form>
        ) : null}
      </div>

      <div
        class={css.ctxView}
        id='ch-ctx-decisions'
        hidden={query.panel !== 'decisions'}
      >
        <div
          class={css.ctxScroll}
          id='ch-decisions-list'
        >
          {pinnedMsgs.length > 0 ? (
            pinnedMsgs.map((m) => {
              const who = members[m.authorId]?.name ?? 'Member'
              const status = m.decisionStatus ?? 'Agreed'
              const statusKey =
                status === 'Agreed' ? 'agreed' : 'open'
              return (
                <div
                  key={m.id}
                  class={css.decCard}
                >
                  <div class={css.decHead}>
                    <strong>{who}</strong>
                    <span
                      class={css.decStatus}
                      data-status={statusKey}
                    >
                      {status}
                    </span>
                  </div>
                  <p>{m.text}</p>
                  <div class={css.decActions}>
                    <button
                      type='button'
                      data-jump-msg={m.id}
                      onclick={browser.jumpToMessage}
                    >
                      Jump
                    </button>
                    <span aria-hidden='true'>·</span>
                    <button
                      action={api.toggleDecisionStatus}
                      data={{ messageId: m.id }}
                    >
                      {status === 'Agreed' ? 'Reopen' : 'Mark agreed'}
                    </button>
                    <span aria-hidden='true'>·</span>
                    <button
                      action={api.togglePin}
                      data={{ messageId: m.id }}
                    >
                      Unpin
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <p class={css.ctxEmpty}>
              No decisions or pinned notes in this stream yet. Hover
              any message and click Pin.
            </p>
          )}
        </div>
      </div>

      <div
        class={css.ctxView}
        id='ch-ctx-files'
        hidden={query.panel !== 'files'}
      >
        <div
          class={css.ctxScroll}
          id='ch-files-list'
        >
          {hasFiles ? (
            <>
              {mediaItems.length > 0 ? (
                <div class={css.fileGrid}>
                  {mediaItems.map((img) => (
                    <button
                      key={img.url}
                      type='button'
                      class={css.fileThumb}
                      data-lightbox={img.url}
                      data-caption={img.caption}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        referrerPolicy='no-referrer'
                      />
                    </button>
                  ))}
                </div>
              ) : null}
              {fileItems.map((f) => (
                <button
                  key={f.name}
                  type='button'
                  class={css.fileItem}
                  data-copy-file={f.summary}
                >
                  <div class={css.fiInfo}>
                    <strong>{f.name}</strong>
                    <span>{f.meta}</span>
                  </div>
                  <Icon
                    name='download'
                    size={14}
                  />
                </button>
              ))}
              {codeItems.map((c) => (
                <button
                  key={c.id}
                  type='button'
                  class={css.fileItem}
                  data-copy-code={c.id}
                >
                  <div class={css.fiInfo}>
                    <strong>{c.code.filename}</strong>
                    <span>{c.code.lang} snippet</span>
                  </div>
                  <span class={css.fiAction}>Copy</span>
                </button>
              ))}
            </>
          ) : (
            <p class={css.ctxEmpty}>
              No shared images, snippets, or files in this stream yet.
            </p>
          )}
        </div>
      </div>

      <div
        class={css.ctxView}
        id='ch-ctx-people'
        hidden={query.panel !== 'people'}
      >
        <div
          class={css.ctxScroll}
          id='ch-people-list'
        >
          {memberList.map((m) => {
            const dmId = dmByMember.get(m.id)
            return (
              <div
                key={m.id}
                class={css.personRow}
              >
                <span class={css.avWrap}>
                  <Avatar
                    src={m.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.memberPortrait}
                    data-size='sm'
                    data-illus={m.illustrated ? 'true' : 'false'}
                  />
                  <span
                    class={css.dot}
                    data-size='xs'
                    data-presence={getPresenceClass(m.presence)}
                    aria-hidden='true'
                  />
                </span>
                <div class={css.personInfo}>
                  <strong>{m.name}</strong>
                  <span>
                    {m.presence} · {m.role}
                  </span>
                </div>
                {m.id !== user?.id && dmId ? (
                  <a
                    href={buildHref(dmId, query, {
                      panel: 'thread',
                      thread: ''
                    })}
                    class={css.actionGhost}
                    data-size='sm'
                    data-conv-id={dmId}
                  >
                    Message
                  </a>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </WindowContext>
  )
}
