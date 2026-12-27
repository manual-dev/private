import { Icon } from '#ui'
import { buildForumHref } from '../query.ts'
import {
  getChannelLabel,
  getKindIcon,
  getKindLabel,
  renderInlineText
} from '../shared.tsx'
import * as browser from './browser.ts'
import * as css from './style.css'
import type { ForumQueryState } from '../query.ts'
import type {
  ForumMember,
  ForumReply,
  ForumThread
} from '../types.ts'

export function OP({
  thread,
  author,
  totalReplies,
  solution,
  solutionAuthor,
  query,
  basePath = '/forum'
}: {
  thread: ForumThread
  author: ForumMember
  totalReplies: number
  solution?: ForumReply
  solutionAuthor?: ForumMember
  query: ForumQueryState
  basePath?: string
}) {
  const memberHref = buildForumHref(query, { member: author.id }, basePath)
  return (
    <>
      <header
        class={css.threadHead}
        id='fr-thread-head'
      >
        <div
          class={css.threadEyebrow}
          id='fr-thread-eyebrow'
        >
          <span
            class={css.kindBadge}
            data-kind={thread.kind}
          >
            <Icon
              name={getKindIcon(thread.kind)}
              size={12}
            />
            {getKindLabel(thread.kind)}
          </span>
          <span>{getChannelLabel(thread.channel)}</span>
          <span>{thread.num}</span>
          {thread.pinned ? (
            <span class={css.eyebrowPin}>
              <Icon
                name='push-pin-simple'
                weight='fill'
                size={11}
              />
              Pinned
            </span>
          ) : null}
        </div>

        <h1 id='fr-thread-title'>{thread.title}</h1>

        <div
          class={css.threadMeta}
          id='fr-thread-meta'
        >
          <span id='fr-meta-replies'>
            {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
          </span>
          <span aria-hidden='true'>·</span>
          <span id='fr-meta-views'>{thread.views} views</span>
          <span aria-hidden='true'>·</span>
          <span id='fr-meta-read'>{thread.readTime} read</span>
          <span aria-hidden='true'>·</span>
          <span id='fr-meta-updated'>{thread.updatedLabel}</span>
          <button
            type='button'
            class={css.metaReadToggle}
            id='fr-toggle-unread'
            onclick={browser.toggleUnread}
          >
            Mark unread
          </button>
        </div>
      </header>

      <article
        class={css.node}
        id='fr-thread-op'
        data-node='true'
      >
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
                data-illus={author.illustrated ? 'true' : 'false'}
              />
              {author.online ? (
                <span
                  class={css.dotOnline}
                  aria-hidden='true'
                />
              ) : null}
            </a>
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
              <span class={css.roleTag}>Author</span>
              <span class={css.handle}>{author.handle}</span>
              <span class={css.sep}>·</span>
              <time class={css.time}>{thread.createdLabel}</time>
            </div>

            <div
              class={css.prose}
              id='fr-op-prose'
            >
              {thread.opParagraphs.map((paragraph) => (
                <p>{renderInlineText(paragraph, query, basePath)}</p>
              ))}

              {thread.figure ? (
                <figure class={css.figure}>
                  <div class={css.figureFrame}>
                    <img
                      src={thread.figure.src}
                      alt={thread.figure.alt}
                    />
                    <button
                      type='button'
                      class={css.altBadge}
                      data-action='open-alt'
                      data-alt={thread.figure.alt}
                      aria-label='Read image description'
                      onclick={browser.openAltPopover}
                    >
                      ALT
                    </button>
                  </div>
                  <figcaption>{thread.figure.caption}</figcaption>
                </figure>
              ) : null}

              {thread.code ? (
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
                      {thread.code.filename}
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
                    <code data-lang={thread.code.language}>
                      {thread.code.code}
                    </code>
                  </pre>
                </div>
              ) : null}
            </div>

            <div
              class={css.actions}
              id='fr-op-actions'
              data-actions='true'
            >
              <button
                type='button'
                class={css.actVote}
                data-action='vote-op'
                aria-pressed={thread.upvoted ? 'true' : 'false'}
                onclick={browser.toggleVote}
              >
                <Icon
                  name='caret-up'
                  weight='fill'
                  size={12}
                />
                <span>{thread.votes}</span>
              </button>
              {thread.reactions.map((react) => (
                <button
                  type='button'
                  class={css.actReact}
                  data-action='toggle-op-reaction'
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
                data-target-op='true'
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
                data-action='reply-top'
                onclick={browser.replyToThread}
              >
                Reply
              </button>
            </div>
          </div>
        </div>
      </article>

      {thread.poll ? (() => {
        const pollTotal = thread.poll.options.reduce(
          (sum, option) => sum + option.votes,
          0
        )

        return (
          <div
            class={css.poll}
            id='fr-poll-mount'
            data-poll='true'
            data-has-vote='false'
            data-status-label={thread.poll.statusLabel}
            data-closes-in={thread.poll.closesIn}
          >
            <div class={css.pollHead}>
              <span class={css.pollQ}>{thread.poll.question}</span>
              <span class={css.pollMeta} data-poll-meta='true'>
                {thread.poll.statusLabel} · {pollTotal} votes ·{' '}
                {thread.poll.closesIn}
              </span>
            </div>
            <div class={css.pollOpts}>
              {thread.poll.options.map((opt) => {
                const pct =
                  pollTotal > 0 ? Math.round((opt.votes / pollTotal) * 100) : 0

                return (
                  <button
                    type='button'
                    class={css.pollOpt}
                    data-selected='false'
                    data-action='vote-poll'
                    data-option-id={opt.id}
                    data-base-votes={String(opt.votes)}
                    style={{ '--poll-pct': `${pct}%` }}
                    onclick={browser.votePollOption}
                  >
                    <span class={css.pollFill} aria-hidden='true' />
                    <span class={css.pollLabel}>{opt.label}</span>
                    <span class={css.pollPct} data-poll-pct='true'>
                      {pct}%
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })() : null}

      <div
        class={css.solutionSummary}
        id='fr-solution-summary'
        hidden={!solution || !solutionAuthor}
      >
        <div class={css.solHead}>
          <span class={css.solLabel}>
            <Icon
              name='check-circle'
              weight='fill'
              size={13}
            />
            Accepted answer
            {solutionAuthor ? ` · ${solutionAuthor.name}` : ''}
          </span>
          <button
            type='button'
            class={css.solJump}
            data-action='jump-solution'
            onclick={browser.jumpToSolution}
          >
            Jump to reply
            <Icon
              name='arrow-right'
              size={12}
            />
          </button>
        </div>
        <p id='fr-sol-excerpt'>{solution?.paragraphs[0] ?? ''}</p>
      </div>
    </>
  )
}
