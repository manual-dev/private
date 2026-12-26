import { Icon } from '#ui'
import * as css from '../style.css'

import type {
  ForumMember,
  ForumReply,
  ForumThread
} from '../data.ts'

export function ContextPane({
  thread,
  threads,
  participants,
  totalReplies,
  solution
}: {
  thread: ForumThread
  threads: ForumThread[]
  participants: { member: ForumMember; count: number }[]
  totalReplies: number
  solution?: ForumReply
}) {
  return (
    <aside
      class={css.contextPane}
      id='fr-context-pane'
      aria-label='Thread context'
    >
      <header class={css.ctxHead}>
        <span id='fr-ctx-title'>Thread context</span>
        <button
          type='button'
          class={css.drawerClose}
          data-action='close-context'
          aria-label='Close context panel'
        >
          <Icon
            name='x'
            size={16}
          />
        </button>
      </header>

      <div
        class={css.ctxBody}
        id='fr-ctx-overview'
      >
        <section class={css.ctxSection}>
          <div class={css.ctxLabelRow}>
            <h3>Outline</h3>
          </div>
          <nav
            class={css.outline}
            id='fr-outline'
            aria-label='Thread sections'
          >
            <button
              type='button'
              class={css.outlineBtn}
              data-jump-anchor='fr-thread-head'
            >
              Original post
            </button>
            {solution ? (
              <button
                type='button'
                class={`${css.outlineBtn} ${css.solved}`}
                data-jump-anchor='accepted-solution'
              >
                Accepted answer
              </button>
            ) : null}
            <button
              type='button'
              class={css.outlineBtn}
              data-jump-anchor='fr-replies-container'
            >
              Replies ({totalReplies})
            </button>
            <button
              type='button'
              class={css.outlineBtn}
              data-jump-anchor='fr-composer'
            >
              Write reply
            </button>
          </nav>
        </section>

        <section class={css.ctxSection}>
          <div class={css.ctxLabelRow}>
            <h3>Participants</h3>
            <span class={css.ctxCount}>{participants.length}</span>
          </div>
          <div
            class={css.participants}
            id='fr-participants'
          >
            {participants.map(({ member, count }) => (
              <button
                type='button'
                class={css.participantRow}
                data-open-member={member.id}
              >
                <img
                  src={member.avatar}
                  alt={member.name}
                  class={
                    member.illustrated
                      ? `${css.avatar} ${css.sm} ${css.illus}`
                      : `${css.avatar} ${css.sm}`
                  }
                />
                <span class={css.pCopy}>
                  <strong>{member.name}</strong>
                  <span>{member.role ?? member.handle}</span>
                </span>
                <span class={css.pCount}>{count}</span>
              </button>
            ))}
          </div>
        </section>

        <section class={css.ctxSection}>
          <div class={css.ctxLabelRow}>
            <h3>Related threads</h3>
          </div>
          <div
            class={css.related}
            id='fr-related'
          >
            {thread.relatedIds.map((rid) => {
              const target = threads.find((t) => t.id === rid)

              if (!target) {
                return null
              }

              return (
                <button
                  type='button'
                  class={css.relatedRow}
                  data-open-thread={target.id}
                >
                  <span class={css.relNum}>{target.num}</span>
                  <span class={css.relTitle}>{target.title}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section class={css.ctxSection}>
          <div class={css.ctxLabelRow}>
            <h3>Topics</h3>
          </div>
          <div
            class={css.tags}
            id='fr-ctx-tags'
          >
            {thread.tags.map((tag) => (
              <button
                type='button'
                class={css.tagChip}
                data-filter-tag={tag}
              >
                #{tag}
              </button>
            ))}
          </div>
        </section>

        <p class={css.ctxTip}>
          Press <code>F</code> for focus mode, <code>H</code> for
          answer, <code>↑/↓</code> to step threads, or <code>⌘K</code>{' '}
          for commands.
        </p>
      </div>

      <div
        class={css.ctxBody}
        id='fr-ctx-profile'
        hidden
      />
    </aside>
  )
}
