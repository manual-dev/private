import { Icon } from '#ui'
import { UserAvatarButton } from '../../../UserCard/index.tsx'

import { ReplyActions } from '../ReplyActions/index.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'

const INLINE_FORMAT_RE =
  /(\*\*[^*]+\*\*|`[^`]+`|#[0-9]{4}|@[a-zA-Z0-9_]+)/g

export interface ReplyMemberView {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  online: boolean
  illustrated: boolean
}

export interface ReplyNodeData {
  id: string
  authorId: string
  time: string
  createdAt: number
  votes: number
  upvoted: boolean
  isSolution: boolean
  paragraphs: string[]
  code?: { filename: string; language: string; code: string }
  reactions: { emoji: string; count: number; active: boolean }[]
  children: ReplyNodeData[]
}

export interface ReplyRefLookup {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

function countDescendants(replies: ReplyNodeData[]): number {
  let total = 0
  for (const r of replies) {
    total += 1 + countDescendants(r.children)
  }
  return total
}

function renderInline(
  text: string,
  refs: ReplyRefLookup,
  baseHref: string
): unknown[] {
  const sep = baseHref.includes('?') ? '&' : '?'
  return text.split(INLINE_FORMAT_RE).map((part) => {
    if (
      part.startsWith('**') &&
      part.endsWith('**') &&
      part.length > 4
    ) {
      return <strong>{part.slice(2, -2)}</strong>
    }
    if (
      part.startsWith('`') &&
      part.endsWith('`') &&
      part.length > 2
    ) {
      return <code>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('#') && part.length === 5) {
      const targetId = refs.threadIdByNum.get(part)
      if (targetId) {
        return (
          <a
            href={`/forum/${encodeURIComponent(targetId)}`}
            class={css.inlineRef}
            data-open-thread={targetId}
          >
            {part}
          </a>
        )
      }
      return <span class={css.inlineRef}>{part}</span>
    }
    if (part.startsWith('@') && part.length > 1) {
      const memberId = refs.memberIdByHandle.get(part.toLowerCase())
      if (memberId) {
        return (
          <a
            href={`${baseHref}${sep}member=${encodeURIComponent(memberId)}`}
            class={css.inlineRef}
            data-variant='mention'
            data-open-member={memberId}
          >
            {part}
          </a>
        )
      }
      return <span class={css.inlineRef}>{part}</span>
    }
    return part
  })
}

export function ReplyNode({
  reply,
  threadId,
  opAuthorId,
  members,
  refs,
  isChild,
  memberBaseHref
}: {
  reply: ReplyNodeData
  threadId: string
  opAuthorId: string
  members: Record<string, ReplyMemberView>
  refs: ReplyRefLookup
  isChild: boolean
  memberBaseHref: string
}) {
  const author = members[reply.authorId]
  if (!author) {
    return null
  }

  const sep = memberBaseHref.includes('?') ? '&' : '?'
  const memberHref = `${memberBaseHref}${sep}member=${encodeURIComponent(author.id)}`
  const hasChildren = reply.children.length > 0
  const descendantCount = countDescendants(reply.children)
  const descendantLabel = `${descendantCount} ${descendantCount === 1 ? 'reply' : 'replies'}`

  return (
    <article
      class={css.node}
      data-child={isChild ? 'true' : 'false'}
      data-solution={reply.isSolution ? 'true' : 'false'}
      id={reply.isSolution ? 'accepted-solution' : reply.id}
      data-node='true'
      data-reply-id={reply.id}
      data-has-children={hasChildren ? 'true' : undefined}
      data-collapsed='false'
      data-votes={String(reply.votes)}
      data-created-at={String(reply.createdAt)}
    >
      {isChild ? (
        <>
          <button
            type='button'
            class={css.branchElbow}
            data-action='toggle-collapse'
            data-elbow='true'
            aria-label='Fold parent branch'
            onclick={browser.toggleCollapse}
          />
          <button
            type='button'
            class={css.siblingTrunk}
            data-action='toggle-collapse'
            data-trunk='true'
            aria-label='Fold parent branch'
            onclick={browser.toggleCollapse}
          />
        </>
      ) : null}

      <div
        class={css.nodeRow}
        data-node-row='true'
      >
        <div class={css.nodeGutter}>
          <a
            href={memberHref}
            class={css.avBtn}
            data-open-member={author.id}
            aria-label={`View ${author.name}'s profile`}
          >
            <UserAvatarButton
              user={author}
              size={isChild ? 26 : 32}
              class={css.memberPortrait}
            />
            {author.online ? (
              <span
                class={css.dotOnline}
                data-size={isChild ? 'sm' : undefined}
                aria-hidden='true'
              />
            ) : null}
          </a>

          {hasChildren ? (
            <button
              type='button'
              class={css.spineBtn}
              data-action='toggle-collapse'
              aria-label={`Toggle replies under ${author.name}`}
              title='Fold branch'
              onclick={browser.toggleCollapse}
            >
              <span
                class={css.spinePill}
                aria-hidden='true'
              >
                <span class={css.icMinus}>−</span>
                <span class={css.icPlus}>+</span>
              </span>
              <span
                class={css.spineLine}
                aria-hidden='true'
              />
            </button>
          ) : null}
        </div>

        <div
          class={css.nodeBody}
          data-node-body='true'
        >
          <div class={css.byline}>
            <a
              href={memberHref}
              class={css.authorName}
              data-open-member={author.id}
              data-author-name='true'
            >
              {author.name}
            </a>
            {reply.authorId === opAuthorId ? (
              <span class={css.roleTag}>Author</span>
            ) : null}
            {reply.authorId !== opAuthorId && author.role ? (
              <span
                class={css.roleTag}
                data-variant='subtle'
              >
                {author.role}
              </span>
            ) : null}
            <span class={css.handle}>{author.handle}</span>
            <span class={css.sep}>·</span>
            <time class={css.time}>{reply.time}</time>
            {reply.isSolution ? (
              <span class={css.acceptedFlag}>
                <Icon
                  name='check-circle'
                  weight='fill'
                  size={12}
                />
                Accepted answer
              </span>
            ) : null}
          </div>

          <div class={css.prose}>
            {reply.paragraphs.map((paragraph) => (
              <p>{renderInline(paragraph, refs, memberBaseHref)}</p>
            ))}
            {reply.code ? (
              <div
                class={css.codeWrap}
                data-code-wrap='true'
              >
                <div class={css.codeTop}>
                  <span class={css.codeFile}>
                    <Icon
                      name='code'
                      size={12}
                    />
                    {reply.code.filename}
                  </span>
                  <button
                    type='button'
                    class={css.copyCode}
                    data-action='copy-code'
                    onclick={browser.copyCode}
                  >
                    <Icon
                      name='copy'
                      size={12}
                    />
                    Copy
                  </button>
                </div>
                <pre>
                  <code data-lang={reply.code.language}>
                    {reply.code.code}
                  </code>
                </pre>
              </div>
            ) : null}
          </div>

          <ReplyActions
            threadId={threadId}
            replyId={reply.id}
            votes={reply.votes}
            upvoted={reply.upvoted}
            isSolution={reply.isSolution}
            reactions={reply.reactions}
            hasChildren={hasChildren}
            descendantLabel={descendantLabel}
          />

          {hasChildren ? (
            <button
              type='button'
              class={css.collapsedStub}
              data-action='toggle-collapse'
              onclick={browser.toggleCollapse}
            >
              <span
                class={css.stubIcon}
                aria-hidden='true'
              >
                +
              </span>
              <span>Show {descendantLabel}</span>
            </button>
          ) : null}
        </div>
      </div>

      {hasChildren ? (
        <div class={css.childrenCollapse}>
          <div class={css.childrenClip}>
            <div
              class={css.children}
              data-children='true'
            >
              {reply.children.map((child) => (
                <ReplyNode
                  reply={child}
                  threadId={threadId}
                  opAuthorId={opAuthorId}
                  members={members}
                  refs={refs}
                  isChild
                  memberBaseHref={memberBaseHref}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  )
}
