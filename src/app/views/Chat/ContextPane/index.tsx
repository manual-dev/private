import { Icon } from '#ui'
import * as chatData from '../data.ts'
import type { ChatMember, ChatMessage } from '../data.ts'
import * as css from './style.css'

interface ContextPaneProps {
  activeThreadMsg: ChatMessage
  threadAuthor: ChatMember
  pinnedCount: number
}

export function ContextPane({
  activeThreadMsg,
  threadAuthor,
  pinnedCount
}: ContextPaneProps) {
  return (
    <aside
      class={css.ctxPane}
      id='ch-ctx-pane'
      aria-label='Thread, decisions, files, and people'
    >
      <header class={css.ctxHead}>
        <div class={css.ctxTabs} role='tablist'>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-ctx-tab='thread'
            data-active='true'
            aria-selected='true'
          >
            Thread
          </button>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-ctx-tab='decisions'
            data-active='false'
            aria-selected='false'
          >
            Decisions{' '}
            <span class={css.tabNum} id='ch-decisions-count'>
              {pinnedCount}
            </span>
          </button>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-ctx-tab='files'
            data-active='false'
            aria-selected='false'
          >
            Files
          </button>
          <button
            type='button'
            class={css.ctab}
            role='tab'
            data-ctx-tab='people'
            data-active='false'
            aria-selected='false'
          >
            People
          </button>
        </div>
        <button
          type='button'
          class={css.iconBtn}
          data-size='sm'
          id='ch-close-ctx-btn'
          aria-label='Close inspector panel'
        >
          <Icon name='x' size={14} />
        </button>
      </header>

      <div class={css.ctxView} id='ch-ctx-thread'>
        <div class={css.ctxScroll} id='ch-thread-scroll'>
          <div class={css.threadRoot} id='ch-thread-root'>
            <div class={css.trHead}>
              <img
                src={threadAuthor.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={css.avatar}
                data-size='xs'
                data-illus={threadAuthor.illustrated ? 'true' : 'false'}
              />
              <div>
                <strong>{threadAuthor.name}</strong>
                <time>{activeThreadMsg.time}</time>
              </div>
            </div>
            <p>{activeThreadMsg.text}</p>
          </div>

          <div class={css.repliesRule}>
            <span id='ch-thread-reply-label'>
              {activeThreadMsg.replies.length} replies
            </span>
          </div>

          <div class={css.threadReplies} id='ch-thread-replies'>
            {activeThreadMsg.replies.map((rep) => {
              const rm = chatData.MEMBERS[rep.authorId] ?? chatData.MEMBERS.nina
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
            })}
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

      <div class={css.ctxView} id='ch-ctx-decisions' hidden>
        <div class={css.ctxScroll} id='ch-decisions-list' />
      </div>

      <div class={css.ctxView} id='ch-ctx-files' hidden>
        <div class={css.ctxScroll} id='ch-files-list' />
      </div>

      <div class={css.ctxView} id='ch-ctx-people' hidden>
        <div class={css.ctxScroll} id='ch-people-list' />
      </div>
    </aside>
  )
}
