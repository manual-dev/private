import { UserAvatarButton } from '../../UserCard/index.tsx'
import { Avatar } from '#ui'
import { getContext } from '#context'

import { WindowContext } from '../../Window/index.tsx'
import * as api from './api.ts'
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
  const basePath = threadId
    ? `/forum/${encodeURIComponent(threadId)}`
    : '/forum'
  const memberParam = (sp.get('member') ?? '').trim()
  const authorParam = (sp.get('author') ?? '').trim()
  const tagParam = (sp.get('tag') ?? '').trim()

  const {
    totalReplies,
    hasSolution,
    participants,
    relatedThreads,
    tags
  } = await api.getForumContextPaneData(threadId, memberParam)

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
              <div class={css.participantRow}>
                <UserAvatarButton
                  user={member}
                  size={28}
                  class={css.memberPortrait}
                />
                <span class={css.pCopy}>
                  <strong>{member.name}</strong>
                  <span>{member.role ?? member.handle}</span>
                </span>
                <span class={css.pCount}>{count}</span>
              </div>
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
                href={buildHref(
                  sp,
                  {},
                  `/forum/${encodeURIComponent(target.id)}`
                )}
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
    </WindowContext>
  )
}
