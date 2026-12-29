import { getContext } from '#context'

import { WindowContext } from '../../Window/index.tsx'
import { getForumContextPaneData } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

function buildHref(
  sp: URLSearchParams,
  overrides: Record<string, string>,
  basePath: string
): string {
  const next = new URLSearchParams(sp)
  for (const [key, val] of Object.entries(overrides)) {
    if (!val) {
      next.delete(key)
    } else {
      next.set(key, val)
    }
  }
  const qs = next.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export async function ContextPane() {
  const ctx = getContext()
  const threadId = ctx.params?.id ?? ''
  const sp = new URL(ctx.request.url).searchParams
  const basePath = threadId ? `/forum/${encodeURIComponent(threadId)}` : '/forum'
  const memberParam = (sp.get('member') ?? '').trim()
  const authorParam = (sp.get('author') ?? '').trim()
  const tagParam = (sp.get('tag') ?? '').trim()

  const {
    totalReplies,
    hasSolution,
    participants,
    relatedThreads,
    tags,
    activeMember
  } = await getForumContextPaneData(threadId, memberParam)

  const filteringThisMember = Boolean(
    activeMember && authorParam === activeMember.id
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
                href={buildHref(sp, { member: member.id }, basePath)}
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
                href={buildHref(sp, {}, `/forum/${encodeURIComponent(target.id)}`)}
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
                href={buildHref(
                  sp,
                  { tag: tagParam === tag ? '' : tag },
                  '/forum'
                )}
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
              href={buildHref(sp, { member: '' }, basePath)}
              class={css.profileBack}
              data-action='back-to-context'
            >
              ← Back to Context
            </a>
            <div class={css.profCard}>
              <div class={css.profBanner}>
                <img src={activeMember.banner} alt='' />
              </div>
              <img
                src={activeMember.avatar}
                alt={activeMember.name}
                class={css.profAvatar}
                data-illus={activeMember.illustrated ? 'true' : 'false'}
              />
              <div>
                <h3 class={css.profName}>{activeMember.name}</h3>
                <div class={css.profMeta}>
                  {activeMember.handle} · {activeMember.location} · Joined{' '}
                  {activeMember.joined}
                </div>
              </div>
              <p class={css.profBio}>{activeMember.bio}</p>
              <div class={css.profStats}>
                <div class={css.profStat}>
                  <strong>{activeMember.threadsCount}</strong>
                  <span>Threads</span>
                </div>
                <div class={css.profStat}>
                  <strong>{activeMember.repliesCount}</strong>
                  <span>Replies</span>
                </div>
                <div class={css.profStat}>
                  <strong>{activeMember.solutionsCount}</strong>
                  <span>Answers</span>
                </div>
              </div>
              <a
                href={buildHref(
                  sp,
                  {
                    author: filteringThisMember ? '' : activeMember.id,
                    member: ''
                  },
                  '/forum'
                )}
                class={css.profFilter}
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
