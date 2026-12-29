import { Icon } from '#ui'
import {
  buildForumHref,
  getForumBasePath,
  getForumThreadId,
  parseForumQuery,
  type ForumQueryState
} from '../href.ts'
import {
  countReplies,
  loadInlineRefContext,
  renderInlineText,
  type InlineRefContext
} from '../shared.tsx'
import type { ForumMember, ForumReply } from '../types.ts'
import {
  getForumReplyListData,
  toggleReplyReaction,
  toggleReplySolution,
  toggleReplyVote
} from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export function ReplyNode({
  reply,
  threadId,
  opAuthorId,
  members,
  refs,
  isChild,
  query,
  basePath = '/forum'
}: {
  reply: ForumReply
  threadId: string
  opAuthorId: string
  members: Record<string, ForumMember>
  refs: InlineRefContext
  isChild: boolean
  query: ForumQueryState
  basePath?: string
}) {
  const author = members[reply.authorId]

  if (!author) {
    return null
  }

  const memberHref = buildForumHref(query, { member: author.id }, basePath)
  const hasChildren = Boolean(reply.children?.length)
  const descendantCount = countReplies(reply.children ?? [])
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
            <img
              src={author.avatar}
              alt={author.name}
              class={css.avatar}
              data-size={isChild ? 'sm' : undefined}
              data-illus={author.illustrated ? 'true' : 'false'}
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
            ) : author.role ? (
              <span class={css.roleTag} data-variant='subtle'>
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
              <p>{renderInlineText(paragraph, refs, query, basePath)}</p>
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

          <div
            class={css.actions}
            data-actions='true'
          >
            <button
              action={toggleReplyVote}
              data={{ replyId: reply.id }}
              class={css.actVote}
              data-action='vote-reply'
              data-reply-id={reply.id}
              aria-pressed={reply.upvoted ? 'true' : 'false'}
            >
              <Icon
                name='caret-up'
                weight='fill'
                size={12}
              />
              <span>{reply.votes}</span>
            </button>
            {(reply.reactions ?? []).map((react) => (
              <button
                action={toggleReplyReaction}
                data={{ replyId: reply.id, emoji: react.emoji }}
                class={css.actReact}
                data-action='toggle-reaction'
                data-reply-id={reply.id}
                data-emoji={react.emoji}
                aria-pressed={react.active ? 'true' : 'false'}
              >
                {react.emoji} <span>{react.count}</span>
              </button>
            ))}
            <button
              type='button'
              class={css.actIcon}
              data-action='open-react-picker'
              data-reply-id={reply.id}
              aria-label='Add reaction'
              title='Add reaction'
              onclick={browser.openReactionPicker}
            >
              <Icon
                name='smiley'
                size={14}
              />
            </button>
            <button
              type='button'
              class={css.actPlain}
              data-action='inline-reply'
              data-reply-id={reply.id}
              onclick={browser.inlineReply}
            >
              Reply
            </button>
            <button
              type='button'
              class={css.actPlain}
              data-action='quote-reply'
              data-reply-id={reply.id}
              onclick={browser.quoteReply}
            >
              Quote
            </button>
            <button
              action={toggleReplySolution}
              data={{ threadId, replyId: reply.id }}
              class={css.actPlain}
              data-variant={reply.isSolution ? 'solution' : undefined}
              data-action='mark-solution'
              data-reply-id={reply.id}
            >
              {reply.isSolution ? 'Unmark answer' : 'Mark answer'}
            </button>
            {hasChildren ? (
              <button
                type='button'
                class={css.actPlain}
                data-variant='collapse-inline'
                data-action='toggle-collapse'
                onclick={browser.toggleCollapse}
              >
                Hide {descendantLabel}
              </button>
            ) : null}
          </div>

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
              {(reply.children ?? []).map((child) => (
                <ReplyNode
                  reply={child}
                  threadId={threadId}
                  opAuthorId={opAuthorId}
                  members={members}
                  refs={refs}
                  isChild
                  query={query}
                  basePath={basePath}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  )
}

export async function ReplyList() {
  const threadId = getForumThreadId()
  const query = parseForumQuery()
  const basePath = getForumBasePath()
  const [{ opAuthorId, totalReplies, replies, members }, refs] =
    await Promise.all([
      getForumReplyListData(threadId, query.replySort),
      loadInlineRefContext()
    ])

  return (
    <>
      <div class={css.repliesBar}>
        <span id='fr-replies-label'>
          {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
        </span>
        <span
          class={css.repliesLine}
          aria-hidden='true'
        />
        <div class={css.replySorts}>
          <button
            type='button'
            class={css.sortChip}
            id='fr-collapse-all'
            onclick={browser.collapseAll}
          >
            Collapse all
          </button>
          <a
            href={buildForumHref(query, { replySort: 'oldest' }, basePath)}
            class={css.sortChip}
            data-reply-sort='oldest'
            data-active={query.replySort === 'oldest' ? 'true' : undefined}
          >
            Oldest
          </a>
          <a
            href={buildForumHref(query, { replySort: 'newest' }, basePath)}
            class={css.sortChip}
            data-reply-sort='newest'
            data-active={query.replySort === 'newest' ? 'true' : undefined}
          >
            Newest
          </a>
          <a
            href={buildForumHref(query, { replySort: 'top' }, basePath)}
            class={css.sortChip}
            data-reply-sort='top'
            data-active={query.replySort === 'top' ? 'true' : undefined}
          >
            Top
          </a>
        </div>
      </div>

      <div
        class={css.repliesContainer}
        id='fr-replies-container'
      >
        {replies.map((reply) => (
          <ReplyNode
            reply={reply}
            threadId={threadId}
            opAuthorId={opAuthorId}
            members={members}
            refs={refs}
            isChild={false}
            query={query}
            basePath={basePath}
          />
        ))}
      </div>
    </>
  )
}
