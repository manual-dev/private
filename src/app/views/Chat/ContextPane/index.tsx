import { Icon } from '#ui'
import { WindowContext } from '../../Window/index.tsx'
import { CURRENT_USER_ID, MEMBERS } from '../members.ts'
import { buildChatHref } from '../query.ts'
import { getPresenceClass } from '../shared.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { ChatQueryState } from '../query.ts'
import type {
  ChatCodeBlock,
  ChatConversation,
  ChatFile,
  ChatMedia,
  ChatMember,
  ChatMessage
} from '../types.ts'

interface ContextPaneProps {
  activeConv: ChatConversation
  allConversations: ChatConversation[]
  activeThreadMsg: ChatMessage | undefined
  threadAuthor: ChatMember
  pinnedMsgs: ChatMessage[]
  query: ChatQueryState
}

export function ContextPane({
  activeConv,
  allConversations,
  activeThreadMsg,
  threadAuthor,
  pinnedMsgs,
  query
}: ContextPaneProps) {
  const mediaItems: ChatMedia[] = []
  const fileItems: ChatFile[] = []
  const codeItems: Array<{ id: string; code: ChatCodeBlock }> = []
  for (const m of activeConv.messages) {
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
    mediaItems.length > 0 || fileItems.length > 0 || codeItems.length > 0

  const members = Object.values(MEMBERS)

  const tabs = (
    <div class={css.ctxTabs} role='tablist'>
      <a
        href={buildChatHref(activeConv.id, query, { panel: 'thread' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='thread'
        data-active={query.panel === 'thread' ? 'true' : 'false'}
        aria-selected={query.panel === 'thread' ? 'true' : 'false'}
      >
        Thread
      </a>
      <a
        href={buildChatHref(activeConv.id, query, { panel: 'decisions' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='decisions'
        data-active={query.panel === 'decisions' ? 'true' : 'false'}
        aria-selected={query.panel === 'decisions' ? 'true' : 'false'}
      >
        Decisions{' '}
        <span class={css.tabNum} id='ch-decisions-count'>
          {pinnedMsgs.length}
        </span>
      </a>
      <a
        href={buildChatHref(activeConv.id, query, { panel: 'files' })}
        class={css.ctab}
        role='tab'
        data-ctx-tab='files'
        data-active={query.panel === 'files' ? 'true' : 'false'}
        aria-selected={query.panel === 'files' ? 'true' : 'false'}
      >
        Files
      </a>
      <a
        href={buildChatHref(activeConv.id, query, { panel: 'people' })}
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
        <div class={css.ctxScroll} id='ch-thread-scroll'>
          <div class={css.threadRoot} id='ch-thread-root'>
            {activeThreadMsg ? (
              <>
                <div class={css.trHead}>
                  <img
                    src={threadAuthor.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.avatar}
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

          <div class={css.threadReplies} id='ch-thread-replies'>
            {activeThreadMsg && activeThreadMsg.replies.length > 0 ? (
              activeThreadMsg.replies.map((rep) => {
                const rm =
                  MEMBERS[rep.authorId] ?? MEMBERS.nina
                return (
                  <div key={rep.id} class={css.tReply}>
                    <img
                      src={rm.avatar}
                      alt=''
                      referrerPolicy='no-referrer'
                      class={css.avatar}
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

        <div class={css.threadComposer}>
          <textarea
            id='ch-thread-input'
            rows={1}
            placeholder='Reply in thread…'
            aria-label='Reply in thread'
          />
          <div class={css.tcFoot}>
            <span>Enter to reply</span>
            <button
              type='button'
              class={css.primaryBtn}
              data-size='sm'
              id='ch-thread-send-btn'
            >
              Reply
            </button>
          </div>
        </div>
      </div>

      <div
        class={css.ctxView}
        id='ch-ctx-decisions'
        hidden={query.panel !== 'decisions'}
      >
        <div class={css.ctxScroll} id='ch-decisions-list'>
          {pinnedMsgs.length > 0 ? (
            pinnedMsgs.map((m) => {
              const who =
                MEMBERS[m.authorId]?.name ?? 'Member'
              const status = m.decisionStatus ?? 'Agreed'
              const statusKey = status === 'Agreed' ? 'agreed' : 'open'
              return (
                <div key={m.id} class={css.decCard}>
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
                      type='button'
                      data-toggle-decision-status={m.id}
                    >
                      {status === 'Agreed' ? 'Reopen' : 'Mark agreed'}
                    </button>
                    <span aria-hidden='true'>·</span>
                    <button type='button' data-toggle-pin={m.id}>
                      Unpin
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <p class={css.ctxEmpty}>
              No decisions or pinned notes in this stream yet. Hover any
              message and click Pin.
            </p>
          )}
        </div>
      </div>

      <div
        class={css.ctxView}
        id='ch-ctx-files'
        hidden={query.panel !== 'files'}
      >
        <div class={css.ctxScroll} id='ch-files-list'>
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
                  <Icon name='download' size={14} />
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
        <div class={css.ctxScroll} id='ch-people-list'>
          {members.map((m) => {
            const dm = allConversations.find(
              (c) => c.kind === 'dm' && c.memberId === m.id
            )
            return (
              <div key={m.id} class={css.personRow}>
                <span class={css.avWrap}>
                  <img
                    src={m.avatar}
                    alt=''
                    referrerPolicy='no-referrer'
                    class={css.avatar}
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
                {m.id !== CURRENT_USER_ID && dm ? (
                  <a
                    href={buildChatHref(dm.id, query, {
                      panel: 'thread',
                      thread: ''
                    })}
                    class={css.ghostBtn}
                    data-size='sm'
                    data-conv-id={dm.id}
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
