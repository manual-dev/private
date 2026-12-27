import { WindowContext } from '../../Window/index.tsx'
import {
  buildForumHref,
  forumThreadHref,
  type ForumQueryState
} from '../query.ts'
import * as css from './style.css'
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
  solution,
  query
}: {
  thread: ForumThread
  threads: ForumThread[]
  participants: { member: ForumMember; count: number }[]
  totalReplies: number
  solution?: ForumReply
  query: ForumQueryState
}) {
  return (
    <WindowContext
      label='Thread context'
      title='Thread context'
      titleId='fr-ctx-title'
      flush
    >

      <div
        class={css.ctxBody}
        id='fr-ctx-overview'
      >
        <section class={css.ctxSection}>
          <div class={css.ctxLabelRow}>
            <h3>Outline</h3>
          </div>
          <nav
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
                class={css.outlineBtn}
                data-variant='solved'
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
                  class={css.avatar}
                  data-size='sm'
                  data-illus={member.illustrated ? 'true' : 'false'}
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
                <a
                  href={forumThreadHref(target.id, query)}
                  class={css.relatedRow}
                  data-open-thread={target.id}
                >
                  <span class={css.relNum}>{target.num}</span>
                  <span class={css.relTitle}>{target.title}</span>
                </a>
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
              <a
                href={buildForumHref(query, {
                  tag: query.tag === tag ? '' : tag
                })}
                class={css.tagChip}
                data-filter-tag={tag}
              >
                #{tag}
              </a>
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
    </WindowContext>
  )
}
