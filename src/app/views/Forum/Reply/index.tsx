import { Icon } from '#ui'
import { MEMBERS } from '../ContextPane/data.ts'
import { buildForumHref } from '../query.ts'
import { countReplies, renderInlineText } from '../shared.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'
import type { ForumQueryState } from '../query.ts'
import type { ForumReply } from '../types.ts'

export function ReplyNode({
  reply,
  opAuthorId,
  isChild,
  query,
  basePath = '/forum'
}: {
  reply: ForumReply
  opAuthorId: string
  isChild: boolean
  query: ForumQueryState
  basePath?: string
}) {
  const author = MEMBERS[reply.authorId]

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
              <p>{renderInlineText(paragraph, query, basePath)}</p>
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
              type='button'
              class={css.actVote}
              data-action='vote-reply'
              data-reply-id={reply.id}
              aria-pressed={reply.upvoted ? 'true' : 'false'}
              onclick={browser.toggleVote}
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
                type='button'
                class={css.actReact}
                data-action='toggle-reaction'
                data-reply-id={reply.id}
                data-emoji={react.emoji}
                aria-pressed={react.active ? 'true' : 'false'}
                onclick={browser.toggleReaction}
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
              type='button'
              class={css.actPlain}
              data-variant={reply.isSolution ? 'solution' : undefined}
              data-action='mark-solution'
              data-reply-id={reply.id}
              onclick={browser.toggleSolution}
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
                  opAuthorId={opAuthorId}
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

export function ReplyList({
  replies,
  opAuthorId,
  totalReplies,
  query,
  basePath = '/forum'
}: {
  replies: ForumReply[]
  opAuthorId: string
  totalReplies: number
  query: ForumQueryState
  basePath?: string
}) {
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
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='oldest'
            data-active='true'
            onclick={browser.sortReplies}
          >
            Oldest
          </button>
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='newest'
            onclick={browser.sortReplies}
          >
            Newest
          </button>
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='top'
            onclick={browser.sortReplies}
          >
            Top
          </button>
        </div>
      </div>

      <div
        class={css.repliesContainer}
        id='fr-replies-container'
      >
        {replies.map((reply) => (
          <ReplyNode
            reply={reply}
            opAuthorId={opAuthorId}
            isChild={false}
            query={query}
            basePath={basePath}
          />
        ))}
      </div>
    </>
  )
}
