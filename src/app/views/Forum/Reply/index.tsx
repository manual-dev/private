import { Icon } from '#ui'
import { MEMBERS } from '../data.ts'
import { countReplies, renderInlineText } from '../shared.tsx'
import * as parentCss from '../style.css'
import * as css from './style.css'
import type { ForumReply } from '../data.ts'

export function ReplyNode({
  reply,
  opAuthorId,
  isChild
}: {
  reply: ForumReply
  opAuthorId: string
  isChild: boolean
}) {
  const author = MEMBERS[reply.authorId]

  if (!author) {
    return null
  }

  const hasChildren = Boolean(reply.children?.length)
  const descendantCount = countReplies(reply.children ?? [])
  const descendantLabel = `${descendantCount} ${descendantCount === 1 ? 'reply' : 'replies'}`

  return (
    <article
      class={[
        parentCss.node,
        isChild ? parentCss.child : '',
        reply.isSolution ? parentCss.solution : ''
      ]
        .filter(Boolean)
        .join(' ')}
      id={reply.isSolution ? 'accepted-solution' : reply.id}
      data-reply-id={reply.id}
      data-has-children={hasChildren ? 'true' : undefined}
      data-collapsed='false'
    >
      {isChild ? (
        <>
          <button
            type='button'
            class={parentCss.branchElbow}
            data-action='toggle-collapse'
            aria-label='Fold parent branch'
          />
          <button
            type='button'
            class={parentCss.siblingTrunk}
            data-action='toggle-collapse'
            aria-label='Fold parent branch'
          />
        </>
      ) : null}

      <div class={parentCss.nodeRow}>
        <div class={parentCss.nodeGutter}>
          <button
            type='button'
            class={parentCss.avBtn}
            data-open-member={author.id}
            aria-label={`View ${author.name}'s profile`}
          >
            <img
              src={author.avatar}
              alt={author.name}
              class={[
                parentCss.avatar,
                isChild ? parentCss.sm : '',
                author.illustrated ? parentCss.illus : ''
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {author.online ? (
              <span
                class={
                  isChild ? `${parentCss.dotOnline} ${parentCss.sm}` : parentCss.dotOnline
                }
                aria-hidden='true'
              />
            ) : null}
          </button>

          {hasChildren ? (
            <button
              type='button'
              class={parentCss.spineBtn}
              data-action='toggle-collapse'
              aria-label={`Toggle replies under ${author.name}`}
              title='Fold branch'
            >
              <span
                class={parentCss.spinePill}
                aria-hidden='true'
              >
                <span class={parentCss.icMinus}>−</span>
                <span class={parentCss.icPlus}>+</span>
              </span>
              <span
                class={parentCss.spineLine}
                aria-hidden='true'
              />
            </button>
          ) : null}
        </div>

        <div class={parentCss.nodeBody}>
          <div class={parentCss.byline}>
            <button
              type='button'
              class={parentCss.authorName}
              data-open-member={author.id}
            >
              {author.name}
            </button>
            {reply.authorId === opAuthorId ? (
              <span class={parentCss.roleTag}>Author</span>
            ) : author.role ? (
              <span class={`${parentCss.roleTag} ${parentCss.subtle}`}>
                {author.role}
              </span>
            ) : null}
            <span class={parentCss.handle}>{author.handle}</span>
            <span class={parentCss.sep}>·</span>
            <time class={parentCss.time}>{reply.time}</time>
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

          <div class={parentCss.prose}>
            {reply.paragraphs.map((paragraph) => (
              <p>{renderInlineText(paragraph)}</p>
            ))}
            {reply.code ? (
              <div class={parentCss.codeWrap}>
                <div class={parentCss.codeTop}>
                  <span class={parentCss.codeFile}>
                    <Icon
                      name='code'
                      size={12}
                    />
                    {reply.code.filename}
                  </span>
                  <button
                    type='button'
                    class={parentCss.copyCode}
                    data-action='copy-code'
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

          <div class={parentCss.actions}>
            <button
              type='button'
              class={parentCss.actVote}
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
                type='button'
                class={parentCss.actReact}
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
              class={parentCss.actIcon}
              data-action='open-react-picker'
              data-reply-id={reply.id}
              aria-label='Add reaction'
              title='Add reaction'
            >
              <Icon
                name='smiley'
                size={14}
              />
            </button>
            <button
              type='button'
              class={parentCss.actPlain}
              data-action='inline-reply'
              data-reply-id={reply.id}
            >
              Reply
            </button>
            <button
              type='button'
              class={parentCss.actPlain}
              data-action='quote-reply'
              data-reply-id={reply.id}
            >
              Quote
            </button>
            <button
              type='button'
              class={
                reply.isSolution
                  ? `${parentCss.actPlain} ${parentCss.solutionBtn}`
                  : parentCss.actPlain
              }
              data-action='mark-solution'
              data-reply-id={reply.id}
            >
              {reply.isSolution ? 'Unmark answer' : 'Mark answer'}
            </button>
            {hasChildren ? (
              <button
                type='button'
                class={`${parentCss.actPlain} ${parentCss.collapseInline}`}
                data-action='toggle-collapse'
              >
                Hide {descendantLabel}
              </button>
            ) : null}
          </div>

          {hasChildren ? (
            <button
              type='button'
              class={parentCss.collapsedStub}
              data-action='toggle-collapse'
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
        <div class={parentCss.childrenCollapse}>
          <div class={parentCss.childrenClip}>
            <div class={parentCss.children}>
              {(reply.children ?? []).map((child) => (
                <ReplyNode
                  reply={child}
                  opAuthorId={opAuthorId}
                  isChild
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
  totalReplies
}: {
  replies: ForumReply[]
  opAuthorId: string
  totalReplies: number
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
          >
            Collapse all
          </button>
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='oldest'
            data-active='true'
          >
            Oldest
          </button>
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='newest'
          >
            Newest
          </button>
          <button
            type='button'
            class={css.sortChip}
            data-reply-sort='top'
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
          />
        ))}
      </div>
    </>
  )
}
