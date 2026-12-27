import { WindowContext } from '../../Window/index.tsx'
import {
  buildForumHref,
  forumThreadHref,
  type ForumQueryState
} from '../query.ts'
import * as forumCss from '../style.css'
import * as browser from './browser.ts'
import { MEMBERS } from './data.ts'
import * as css from './style.css'
import type {
  ForumMember,
  ForumReply,
  ForumThread
} from '../types.ts'

export function ContextPane({
  thread,
  threads,
  participants,
  totalReplies,
  solution,
  query,
  basePath = '/forum'
}: {
  thread: ForumThread
  threads: ForumThread[]
  participants: { member: ForumMember; count: number }[]
  totalReplies: number
  solution?: ForumReply
  query: ForumQueryState
  basePath?: string
}) {
  const activeMember = query.member ? MEMBERS[query.member] : undefined
  const filteringThisMember = Boolean(
    activeMember && query.author === activeMember.id
  )

  return (
    <WindowContext
      label='Thread context'
      title={activeMember ? 'Member profile' : 'Thread context'}
      titleId='fr-ctx-title'
      flush
    >
      <div
        class={css.ctxBody}
        id='fr-ctx-overview'
        hidden={Boolean(activeMember)}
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
              onclick={browser.jumpToAnchor}
            >
              Original post
            </button>
            {solution ? (
              <button
                type='button'
                class={css.outlineBtn}
                data-variant='solved'
                data-jump-anchor='accepted-solution'
                onclick={browser.jumpToAnchor}
              >
                Accepted answer
              </button>
            ) : null}
            <button
              type='button'
              class={css.outlineBtn}
              data-jump-anchor='fr-replies-container'
              onclick={browser.jumpToAnchor}
            >
              Replies ({totalReplies})
            </button>
            <button
              type='button'
              class={css.outlineBtn}
              data-jump-anchor='fr-composer'
              onclick={browser.jumpToAnchor}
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
              <a
                href={buildForumHref(query, { member: member.id }, basePath)}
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
              </a>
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
        hidden={!activeMember}
      >
        {activeMember ? (
          <>
            <a
              href={buildForumHref(query, { member: '' }, basePath)}
              class={forumCss.profileBack}
              data-action='back-to-context'
            >
              ← Back to Context
            </a>
            <div class={forumCss.profCard}>
              <div class={forumCss.profBanner}>
                <img src={activeMember.banner} alt='' />
              </div>
              <img
                src={activeMember.avatar}
                alt={activeMember.name}
                class={forumCss.profAvatar}
                data-illus={activeMember.illustrated ? 'true' : 'false'}
              />
              <div>
                <h3 class={forumCss.profName}>{activeMember.name}</h3>
                <div class={forumCss.profMeta}>
                  {activeMember.handle} · {activeMember.location} · Joined{' '}
                  {activeMember.joined}
                </div>
              </div>
              <p class={forumCss.profBio}>{activeMember.bio}</p>
              <div class={forumCss.profStats}>
                <div class={forumCss.profStat}>
                  <strong>{activeMember.threadsCount}</strong>
                  <span>Threads</span>
                </div>
                <div class={forumCss.profStat}>
                  <strong>{activeMember.repliesCount}</strong>
                  <span>Replies</span>
                </div>
                <div class={forumCss.profStat}>
                  <strong>{activeMember.solutionsCount}</strong>
                  <span>Answers</span>
                </div>
              </div>
              <a
                href={buildForumHref(
                  query,
                  {
                    author: filteringThisMember ? '' : activeMember.id,
                    member: ''
                  },
                  '/forum'
                )}
                class={forumCss.profFilter}
                data-filter-author={activeMember.id}
              >
                {filteringThisMember
                  ? 'Show all authors'
                  : `Filter threads by ${activeMember.name.split(' ')[0]}`}
              </a>
            </div>
          </>
        ) : null}
      </div>
    </WindowContext>
  )
}
