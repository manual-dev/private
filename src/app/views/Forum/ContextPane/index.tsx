import { WindowContext } from '../../Window/index.tsx'
import {
  buildForumHref,
  forumThreadHref,
  getForumBasePath,
  getForumThreadId,
  parseForumQuery
} from '../query.ts'
import * as forumCss from '../style.css'
import { getForumContextPaneData } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function ContextPane() {
  const threadId = getForumThreadId()
  const query = parseForumQuery()
  const basePath = getForumBasePath()
  const {
    totalReplies,
    hasSolution,
    participants,
    relatedThreads,
    tags,
    activeMember
  } = await getForumContextPaneData(threadId, query.member)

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
            {hasSolution ? (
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
            {relatedThreads.map((target) => (
              <a
                href={forumThreadHref(target.id, query)}
                class={css.relatedRow}
                data-open-thread={target.id}
              >
                <span class={css.relNum}>{target.num}</span>
                <span class={css.relTitle}>{target.title}</span>
              </a>
            ))}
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
            {tags.map((tag) => (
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
          answer, or <code>⌘K</code> for commands.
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
