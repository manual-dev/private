import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  onForumClick,
  onForumInput,
  onForumKeydown,
  onForumSubmit,
  onThreadScroll
} from './browser.ts'
import {
  CHANNELS,
  CURRENT_USER_ID,
  INITIAL_THREADS,
  MEMBERS,
  REACTION_CHOICES
} from './data.ts'

import type {
  ForumMember,
  ForumReply,
  ForumThread,
  ForumThreadKind
} from './data.ts'

export const route = '/forum'

const INLINE_FORMAT_RE = /(\*\*[^*]+\*\*|`[^`]+`|#[0-9]{4}|@[a-zA-Z0-9_]+)/g

function countReplies(replies: ForumReply[]): number {
  let total = 0
  for (const reply of replies) {
    total += 1
    if (reply.children?.length) {
      total += countReplies(reply.children)
    }
  }
  return total
}

function collectParticipants(thread: ForumThread): {
  member: ForumMember
  count: number
}[] {
  const counts = new Map<string, number>()
  counts.set(thread.authorId, 1)

  const stack = [...thread.replies]
  while (stack.length) {
    const item = stack.pop()
    if (!item) {
      continue
    }
    counts.set(item.authorId, (counts.get(item.authorId) ?? 0) + 1)
    if (item.children) {
      for (const child of item.children) {
        stack.push(child)
      }
    }
  }

  const out: { member: ForumMember; count: number }[] = []
  for (const [id, count] of counts.entries()) {
    const member = MEMBERS[id]
    if (member) {
      out.push({ member, count })
    }
  }
  return out.sort((a, b) => b.count - a.count)
}

function findSolution(replies: ForumReply[]): ForumReply | undefined {
  for (const reply of replies) {
    if (reply.isSolution) {
      return reply
    }
    if (reply.children?.length) {
      const nested = findSolution(reply.children)
      if (nested) {
        return nested
      }
    }
  }
  return undefined
}

function getKindIcon(kind: ForumThreadKind): string {
  if (kind === 'question') {
    return 'question'
  }
  if (kind === 'rfc') {
    return 'git-branch'
  }
  if (kind === 'release') {
    return 'megaphone'
  }
  return 'chat-circle'
}

function getKindLabel(kind: ForumThreadKind): string {
  if (kind === 'question') {
    return 'Question'
  }
  if (kind === 'rfc') {
    return 'RFC'
  }
  if (kind === 'release') {
    return 'Release'
  }
  return 'Discussion'
}

function getChannelLabel(id: string): string {
  return CHANNELS.find((ch) => ch.id === id)?.label ?? id
}

function renderInlineText(text: string): unknown[] {
  const parts = text.split(INLINE_FORMAT_RE)
  return parts.map((part) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('#') && part.length === 5) {
      const target = INITIAL_THREADS.find((item) => item.num === part)
      return (
        <button
          type='button'
          class='fr-inline-ref'
          data-open-thread={target?.id ?? ''}
        >
          {part}
        </button>
      )
    }
    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const member = Object.values(MEMBERS).find(
        (m) => m.handle.toLowerCase() === lower
      )
      return (
        <button
          type='button'
          class='fr-inline-ref is-mention'
          data-open-member={member?.id ?? ''}
        >
          {part}
        </button>
      )
    }
    return part
  })
}

function serializeInitialData(): string {
  return JSON.stringify({
    currentUserId: CURRENT_USER_ID,
    channels: CHANNELS,
    members: MEMBERS,
    threads: INITIAL_THREADS,
    reactions: REACTION_CHOICES
  }).replaceAll('</', '<\\/')
}

function ThreadQueueRow({
  thread,
  active
}: {
  thread: ForumThread
  active: boolean
}) {
  const participants = collectParticipants(thread)
  const replyCount = countReplies(thread.replies)
  const statusLabel = thread.solved
    ? 'Solved'
    : thread.kind === 'rfc'
      ? 'Review'
      : 'Open'

  return (
    <button
      type='button'
      class='fr-q-row'
      data-thread-id={thread.id}
      data-channel={thread.channel}
      data-kind={thread.kind}
      data-solved={thread.solved ? 'true' : 'false'}
      data-unread={thread.unread ? 'true' : 'false'}
      data-saved={thread.saved ? 'true' : 'false'}
      data-active={active ? 'true' : 'false'}
    >
      <div class='fr-q-top'>
        <span class={`fr-q-kind is-${thread.kind}`}>
          <Icon
            name={getKindIcon(thread.kind)}
            size={12}
          />
          <span>{thread.num}</span>
        </span>
        {thread.pinned ? (
          <span
            class='fr-q-pin'
            title='Pinned thread'
          >
            <Icon
              name='push-pin-simple'
              weight='fill'
              size={11}
            />
          </span>
        ) : null}
        {thread.unread ? (
          <span
            class='fr-q-unread-dot'
            title='Unread'
          />
        ) : null}
        <time class='fr-q-time'>{thread.time}</time>
      </div>

      <strong class='fr-q-title'>{thread.title}</strong>
      <p class='fr-q-preview'>{thread.preview}</p>

      <div class='fr-q-foot'>
        <div
          class='fr-q-stack'
          aria-hidden='true'
        >
          {participants.slice(0, 3).map(({ member }) => (
            <img
              src={member.avatar}
              alt=''
              class={member.illustrated ? 'is-illus' : ''}
            />
          ))}
        </div>
        <span class='fr-q-channel'>{getChannelLabel(thread.channel)}</span>
        <span class='fr-q-spacer' />
        {thread.solved ? (
          <span
            class='fr-q-solved'
            title={statusLabel}
          >
            <Icon
              name='check-circle'
              weight='fill'
              size={12}
            />
          </span>
        ) : null}
        <span
          class='fr-q-stat'
          title='Votes'
        >
          <Icon
            name='caret-up'
            weight='fill'
            size={10}
          />
          {thread.votes}
        </span>
        <span
          class='fr-q-stat'
          title='Replies'
          data-reply-count={thread.id}
        >
          <Icon
            name='chat-circle'
            size={11}
          />
          {replyCount}
        </span>
      </div>
    </button>
  )
}

function ReplyNode({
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
        'fr-node',
        isChild ? 'is-child' : '',
        hasChildren ? 'has-children' : '',
        reply.isSolution ? 'is-solution' : ''
      ]
        .filter(Boolean)
        .join(' ')}
      id={reply.isSolution ? 'accepted-solution' : reply.id}
      data-reply-id={reply.id}
      data-collapsed='false'
    >
      {isChild ? (
        <>
          <button
            type='button'
            class='fr-branch-elbow'
            data-action='toggle-collapse'
            aria-label='Fold parent branch'
          />
          <button
            type='button'
            class='fr-sibling-trunk'
            data-action='toggle-collapse'
            aria-label='Fold parent branch'
          />
        </>
      ) : null}

      <div class='fr-node-row'>
        <div class='fr-node-gutter'>
          <button
            type='button'
            class='fr-av-btn'
            data-open-member={author.id}
            aria-label={`View ${author.name}'s profile`}
          >
            <img
              src={author.avatar}
              alt={author.name}
              class={[
                'fr-avatar',
                isChild ? 'sm' : '',
                author.illustrated ? 'is-illus' : ''
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {author.online ? (
              <span
                class={isChild ? 'fr-dot-online sm' : 'fr-dot-online'}
                aria-hidden='true'
              />
            ) : null}
          </button>

          {hasChildren ? (
            <button
              type='button'
              class='fr-spine-btn'
              data-action='toggle-collapse'
              aria-label={`Toggle replies under ${author.name}`}
              title='Fold branch'
            >
              <span
                class='fr-spine-pill'
                aria-hidden='true'
              >
                <span class='ic-minus'>−</span>
                <span class='ic-plus'>+</span>
              </span>
              <span
                class='fr-spine-line'
                aria-hidden='true'
              />
            </button>
          ) : null}
        </div>

        <div class='fr-node-body'>
          <div class='fr-byline'>
            <button
              type='button'
              class='fr-author-name'
              data-open-member={author.id}
            >
              {author.name}
            </button>
            {reply.authorId === opAuthorId ? (
              <span class='fr-role-tag'>Author</span>
            ) : author.role ? (
              <span class='fr-role-tag is-subtle'>{author.role}</span>
            ) : null}
            <span class='fr-handle'>{author.handle}</span>
            <span class='fr-sep'>·</span>
            <time class='fr-time'>{reply.time}</time>
            {reply.isSolution ? (
              <span class='fr-accepted-flag'>
                <Icon
                  name='check-circle'
                  weight='fill'
                  size={12}
                />
                Accepted answer
              </span>
            ) : null}
          </div>

          <div class='fr-prose'>
            {reply.paragraphs.map((paragraph) => (
              <p>{renderInlineText(paragraph)}</p>
            ))}
            {reply.code ? (
              <div class='fr-code-wrap'>
                <div class='fr-code-top'>
                  <span class='fr-code-file'>
                    <Icon
                      name='code'
                      size={12}
                    />
                    {reply.code.filename}
                  </span>
                  <button
                    type='button'
                    class='fr-copy-code'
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

          <div class='fr-actions'>
            <button
              type='button'
              class='fr-act-vote'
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
                class='fr-act-react'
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
              class='fr-act-icon'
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
              class='fr-act-plain'
              data-action='inline-reply'
              data-reply-id={reply.id}
            >
              Reply
            </button>
            <button
              type='button'
              class='fr-act-plain'
              data-action='quote-reply'
              data-reply-id={reply.id}
            >
              Quote
            </button>
            <button
              type='button'
              class={
                reply.isSolution
                  ? 'fr-act-plain is-solution-btn'
                  : 'fr-act-plain'
              }
              data-action='mark-solution'
              data-reply-id={reply.id}
            >
              {reply.isSolution ? 'Unmark answer' : 'Mark answer'}
            </button>
            {hasChildren ? (
              <button
                type='button'
                class='fr-act-plain fr-collapse-inline'
                data-action='toggle-collapse'
              >
                Hide {descendantLabel}
              </button>
            ) : null}
          </div>

          {hasChildren ? (
            <button
              type='button'
              class='fr-collapsed-stub'
              data-action='toggle-collapse'
            >
              <span
                class='fr-stub-icon'
                aria-hidden='true'
              >
                +
              </span>
              <span class='fr-stub-text'>Show {descendantLabel}</span>
            </button>
          ) : null}
        </div>
      </div>

      {hasChildren ? (
        <div class='fr-children-collapse'>
          <div class='fr-children-clip'>
            <div class='fr-children'>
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

export function ForumView() {
  const initialThread = INITIAL_THREADS[0]
  const opAuthor = MEMBERS[initialThread.authorId]
  const participants = collectParticipants(initialThread)
  const totalReplies = countReplies(initialThread.replies)
  const solution = findSolution(initialThread.replies)
  const solutionAuthor = solution ? MEMBERS[solution.authorId] : undefined
  const unreadTotal = INITIAL_THREADS.filter((t) => t.unread).length

  return (
    <Window>
      <div
        class='forum'
        id='forum'
        data-zen='false'
        data-context-open='true'
        onclick={onForumClick}
        oninput={onForumInput}
        onkeydown={onForumKeydown}
        onsubmit={onForumSubmit}
      >
        <aside
          class='fr-list-pane'
          id='fr-list-pane'
          aria-label='Threads queue'
        >
          <header class='fr-list-head'>
            <div class='fr-lh-copy'>
              <h2 id='fr-list-heading'>Discussions</h2>
              <span
                class='fr-list-count'
                id='fr-list-count'
              >
                {INITIAL_THREADS.length}
              </span>
            </div>
            <div class='fr-lh-actions'>
              <button
                type='button'
                class='fr-sort-cycle'
                id='fr-queue-sort'
                title='Sort queue'
                aria-label='Sort threads'
              >
                <Icon
                  name='sliders-horizontal'
                  size={14}
                />
                <span id='fr-queue-sort-label'>Active</span>
              </button>
              <button
                type='button'
                class='fr-drawer-close'
                data-action='close-list'
                aria-label='Close threads drawer'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>
          </header>

          <div class='fr-channels' role='tablist' aria-label='Channels'>
            {CHANNELS.map((ch) => (
              <button
                type='button'
                class='fr-ch-btn'
                role='tab'
                data-channel-filter={ch.id}
                aria-selected={ch.id === 'all' ? 'true' : 'false'}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div class='fr-list-controls'>
            <div class='fr-search'>
              <Icon
                name='magnifying-glass'
                size={13}
              />
              <input
                id='fr-filter-input'
                type='search'
                placeholder='Filter title, #num, @author…'
                aria-label='Filter threads'
              />
            </div>

            <div
              class='fr-status-tabs'
              id='fr-status-tabs'
              role='tablist'
              aria-label='Status filter'
            >
              <span
                class='fr-tab-glider'
                id='fr-tab-glider'
                aria-hidden='true'
              />
              <button
                type='button'
                class='fr-st-btn'
                data-list-filter='all'
                data-active='true'
              >
                All
              </button>
              <button
                type='button'
                class='fr-st-btn'
                data-list-filter='unread'
              >
                Unread{unreadTotal > 0 ? ` (${unreadTotal})` : ''}
              </button>
              <button
                type='button'
                class='fr-st-btn'
                data-list-filter='solved'
              >
                Solved
              </button>
              <button
                type='button'
                class='fr-st-btn'
                data-list-filter='saved'
              >
                Saved
              </button>
            </div>
          </div>

          <div
            class='fr-queue'
            id='fr-queue'
          >
            {INITIAL_THREADS.map((thread, idx) => (
              <ThreadQueueRow
                thread={thread}
                active={idx === 0}
              />
            ))}
          </div>

          <div
            class='fr-list-empty'
            id='fr-list-empty'
            hidden
          >
            <Icon
              name='tray'
              size={22}
            />
            <p>No threads match this filter.</p>
            <button
              type='button'
              class='fr-reset-btn'
              id='fr-reset-filters'
            >
              Reset filters
            </button>
          </div>
        </aside>

        <main
          class='fr-reading-pane'
          id='fr-reading-pane'
        >
          <header
            class='fr-pane-bar'
            id='fr-pane-bar'
            data-scrolled='false'
          >
            <div class='fr-pb-left'>
              <button
                type='button'
                class='fr-icon-btn fr-mobile-list-btn'
                data-action='open-list'
                aria-label='Open threads list'
              >
                <Icon
                  name='list-bullets'
                  size={17}
                />
              </button>

              <button
                type='button'
                class='fr-icon-btn fr-zen-desktop'
                id='fr-zen-btn'
                aria-pressed='false'
                title='Focus mode (F)'
                aria-label='Toggle focus mode'
              >
                <Icon
                  name='sidebar-simple'
                  size={16}
                />
              </button>

              <div class='fr-pb-title-stack'>
                <span
                  class='fr-pb-crumb'
                  id='fr-pane-crumb'
                >
                  {getChannelLabel(initialThread.channel)} · {initialThread.num}
                </span>
                <span
                  class='fr-pb-live-title'
                  id='fr-pane-live-title'
                >
                  {initialThread.title}
                </span>
              </div>

              <span
                class={
                  initialThread.solved
                    ? 'fr-pb-status is-solved'
                    : 'fr-pb-status'
                }
                id='fr-pane-status'
              >
                {initialThread.solved ? 'Solved' : 'Open'}
              </span>
            </div>

            <div class='fr-pb-right'>
              <button
                type='button'
                class='fr-jump-btn'
                id='fr-jump-solution'
                hidden={!initialThread.solved}
                title='Jump to accepted answer (H)'
              >
                <Icon
                  name='check-circle'
                  weight='fill'
                  size={12}
                />
                <span>Solution</span>
                <kbd>H</kbd>
              </button>

              <button
                type='button'
                class='fr-new-btn'
                data-action='new-thread'
                title='New thread (N)'
                aria-label='New thread'
              >
                <Icon
                  name='plus'
                  size={14}
                />
                <span>New thread</span>
              </button>

              <button
                type='button'
                class='fr-icon-btn'
                id='fr-watch-btn'
                aria-pressed='true'
                title='Watching thread'
                aria-label='Watch thread'
              >
                <Icon
                  name='bell'
                  weight='fill'
                  size={15}
                />
              </button>

              <button
                type='button'
                class='fr-icon-btn'
                id='fr-bookmark-btn'
                aria-pressed={initialThread.saved ? 'true' : 'false'}
                title='Bookmark thread'
                aria-label='Bookmark thread'
              >
                <Icon
                  name='bookmark-simple'
                  weight={initialThread.saved ? 'fill' : 'regular'}
                  size={15}
                />
              </button>

              <button
                type='button'
                class='fr-icon-btn'
                id='fr-copy-link'
                title='Copy link'
                aria-label='Copy thread link'
              >
                <Icon
                  name='link'
                  size={15}
                />
              </button>

              <button
                type='button'
                class='fr-icon-btn'
                id='fr-context-btn'
                aria-pressed='true'
                title='Toggle context panel'
                aria-label='Toggle thread context panel'
              >
                <Icon
                  name='compass'
                  size={16}
                />
              </button>
            </div>

            <div
              class='fr-read-progress'
              id='fr-read-progress'
              aria-hidden='true'
            />
          </header>

          <div
            class='fr-thread-scroll'
            id='fr-thread-scroll'
            onscroll={onThreadScroll}
          >
            <div
              class='fr-reading-column'
              id='fr-reading-column'
            >
              <header
                class='fr-thread-head'
                id='fr-thread-head'
              >
                <div
                  class='fr-thread-eyebrow'
                  id='fr-thread-eyebrow'
                >
                  <span class={`fr-kind-badge is-${initialThread.kind}`}>
                    <Icon
                      name={getKindIcon(initialThread.kind)}
                      size={12}
                    />
                    {getKindLabel(initialThread.kind)}
                  </span>
                  <span class='fr-eyebrow-ch'>
                    {getChannelLabel(initialThread.channel)}
                  </span>
                  <span class='fr-eyebrow-num'>{initialThread.num}</span>
                  {initialThread.pinned ? (
                    <span class='fr-eyebrow-pin'>
                      <Icon
                        name='push-pin-simple'
                        weight='fill'
                        size={11}
                      />
                      Pinned
                    </span>
                  ) : null}
                </div>

                <h1 id='fr-thread-title'>{initialThread.title}</h1>

                <div
                  class='fr-thread-meta'
                  id='fr-thread-meta'
                >
                  <span id='fr-meta-replies'>
                    {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
                  </span>
                  <span aria-hidden='true'>·</span>
                  <span id='fr-meta-views'>{initialThread.views} views</span>
                  <span aria-hidden='true'>·</span>
                  <span id='fr-meta-read'>{initialThread.readTime} read</span>
                  <span aria-hidden='true'>·</span>
                  <span id='fr-meta-updated'>{initialThread.updatedLabel}</span>
                  <button
                    type='button'
                    class='fr-meta-read-toggle'
                    id='fr-toggle-unread'
                  >
                    Mark unread
                  </button>
                </div>
              </header>

              <article
                class='fr-node fr-op-node'
                id='fr-thread-op'
              >
                <div class='fr-node-row'>
                  <div class='fr-node-gutter'>
                    <button
                      type='button'
                      class='fr-av-btn'
                      data-open-member={opAuthor.id}
                      aria-label={`View ${opAuthor.name}'s profile`}
                    >
                      <img
                        src={opAuthor.avatar}
                        alt={opAuthor.name}
                        class={
                          opAuthor.illustrated
                            ? 'fr-avatar is-illus'
                            : 'fr-avatar'
                        }
                      />
                      {opAuthor.online ? (
                        <span
                          class='fr-dot-online'
                          aria-hidden='true'
                        />
                      ) : null}
                    </button>
                  </div>

                  <div class='fr-node-body'>
                    <div class='fr-byline'>
                      <button
                        type='button'
                        class='fr-author-name'
                        data-open-member={opAuthor.id}
                      >
                        {opAuthor.name}
                      </button>
                      <span class='fr-role-tag'>Author</span>
                      <span class='fr-handle'>{opAuthor.handle}</span>
                      <span class='fr-sep'>·</span>
                      <time class='fr-time'>
                        {initialThread.createdLabel}
                      </time>
                    </div>

                    <div
                      class='fr-prose'
                      id='fr-op-prose'
                    >
                      {initialThread.opParagraphs.map((paragraph) => (
                        <p>{renderInlineText(paragraph)}</p>
                      ))}

                      {initialThread.figure ? (
                        <figure class='fr-figure'>
                          <div class='fr-figure-frame'>
                            <img
                              src={initialThread.figure.src}
                              alt={initialThread.figure.alt}
                            />
                            <button
                              type='button'
                              class='fr-alt-badge'
                              data-action='open-alt'
                              data-alt={initialThread.figure.alt}
                              aria-label='Read image description'
                            >
                              ALT
                            </button>
                          </div>
                          <figcaption>
                            {initialThread.figure.caption}
                          </figcaption>
                        </figure>
                      ) : null}

                      {initialThread.code ? (
                        <div class='fr-code-wrap'>
                          <div class='fr-code-top'>
                            <span class='fr-code-file'>
                              <Icon
                                name='code'
                                size={12}
                              />
                              {initialThread.code.filename}
                            </span>
                            <button
                              type='button'
                              class='fr-copy-code'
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
                            <code data-lang={initialThread.code.language}>
                              {initialThread.code.code}
                            </code>
                          </pre>
                        </div>
                      ) : null}
                    </div>

                    <div
                      class='fr-actions'
                      id='fr-op-actions'
                    >
                      <button
                        type='button'
                        class='fr-act-vote'
                        data-action='vote-op'
                        aria-pressed={initialThread.upvoted ? 'true' : 'false'}
                      >
                        <Icon
                          name='caret-up'
                          weight='fill'
                          size={12}
                        />
                        <span>{initialThread.votes}</span>
                      </button>
                      {initialThread.reactions.map((react) => (
                        <button
                          type='button'
                          class='fr-act-react'
                          data-action='toggle-op-reaction'
                          data-emoji={react.emoji}
                          aria-pressed={react.active ? 'true' : 'false'}
                        >
                          {react.emoji} <span>{react.count}</span>
                        </button>
                      ))}
                      <button
                        type='button'
                        class='fr-act-icon'
                        data-action='open-react-picker'
                        data-target-op='true'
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
                        class='fr-act-plain'
                        data-action='reply-top'
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              <div id='fr-poll-mount' />

              <div
                class='fr-solution-summary'
                id='fr-solution-summary'
                hidden={!solution || !solutionAuthor}
              >
                <div class='fr-sol-head'>
                  <span class='fr-sol-label'>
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
                    class='fr-sol-jump'
                    data-action='jump-solution'
                  >
                    Jump to reply
                    <Icon
                      name='arrow-right'
                      size={12}
                    />
                  </button>
                </div>
                <p id='fr-sol-excerpt'>
                  {solution?.paragraphs[0] ?? ''}
                </p>
              </div>

              <div class='fr-replies-bar'>
                <span
                  class='fr-replies-label'
                  id='fr-replies-label'
                >
                  {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
                </span>
                <span
                  class='fr-replies-line'
                  aria-hidden='true'
                />
                <div class='fr-reply-sorts'>
                  <button
                    type='button'
                    class='fr-sort-chip'
                    id='fr-collapse-all'
                  >
                    Collapse all
                  </button>
                  <button
                    type='button'
                    class='fr-sort-chip'
                    data-reply-sort='oldest'
                    data-active='true'
                  >
                    Oldest
                  </button>
                  <button
                    type='button'
                    class='fr-sort-chip'
                    data-reply-sort='newest'
                  >
                    Newest
                  </button>
                  <button
                    type='button'
                    class='fr-sort-chip'
                    data-reply-sort='top'
                  >
                    Top
                  </button>
                </div>
              </div>

              <div
                class='fr-replies-container'
                id='fr-replies-container'
              >
                {initialThread.replies.map((reply) => (
                  <ReplyNode
                    reply={reply}
                    opAuthorId={initialThread.authorId}
                    isChild={false}
                  />
                ))}
              </div>

              <section
                class='fr-composer'
                id='fr-composer'
                aria-label='Write a reply'
              >
                <div
                  class='fr-quote-banner'
                  id='fr-quote-banner'
                  hidden
                >
                  <Icon
                    name='quotes'
                    size={13}
                  />
                  <span id='fr-quote-label'>Quoting</span>
                  <button
                    type='button'
                    class='fr-quote-dismiss'
                    id='fr-quote-dismiss'
                    aria-label='Remove quote'
                  >
                    <Icon
                      name='x'
                      size={12}
                    />
                  </button>
                </div>

                <div class='fr-comp-top'>
                  <div class='fr-comp-who'>
                    <img
                      src={MEMBERS[CURRENT_USER_ID].avatar}
                      alt={MEMBERS[CURRENT_USER_ID].name}
                      class='fr-avatar xs'
                    />
                    <span>
                      Reply as <strong>{MEMBERS[CURRENT_USER_ID].name}</strong>
                    </span>
                  </div>

                  <div class='fr-comp-tools'>
                    <button
                      type='button'
                      class='fr-tool-btn'
                      data-md-wrap='**'
                      title='Bold'
                      aria-label='Bold'
                    >
                      B
                    </button>
                    <button
                      type='button'
                      class='fr-tool-btn is-italic'
                      data-md-wrap='*'
                      title='Italic'
                      aria-label='Italic'
                    >
                      I
                    </button>
                    <button
                      type='button'
                      class='fr-tool-btn'
                      data-md-wrap='`'
                      title='Inline code'
                      aria-label='Inline code'
                    >
                      <Icon
                        name='code'
                        size={13}
                      />
                    </button>
                    <button
                      type='button'
                      class='fr-tool-btn'
                      data-md-prefix='> '
                      title='Blockquote'
                      aria-label='Blockquote'
                    >
                      <Icon
                        name='quotes'
                        size={13}
                      />
                    </button>
                  </div>

                  <div
                    class='fr-comp-tabs'
                    role='tablist'
                  >
                    <button
                      type='button'
                      class='fr-ct-btn'
                      data-comp-mode='write'
                      data-active='true'
                    >
                      Write
                    </button>
                    <button
                      type='button'
                      class='fr-ct-btn'
                      data-comp-mode='preview'
                    >
                      Preview
                    </button>
                  </div>
                </div>

                <div class='fr-comp-field'>
                  <textarea
                    id='fr-reply-input'
                    rows={4}
                    placeholder='Add to the discussion… type @ to mention, # to link a thread, or markdown.'
                    aria-label='Reply text'
                  />
                  <div
                    class='fr-autocomplete'
                    id='fr-reply-ac'
                    hidden
                  />
                </div>

                <div
                  class='fr-reply-preview fr-prose'
                  id='fr-reply-preview'
                  hidden
                />

                <footer class='fr-comp-foot'>
                  <span class='fr-comp-hint'>
                    Ctrl/Cmd + Enter to post · @mention · #thread
                  </span>
                  <button
                    type='button'
                    class='fr-submit-btn'
                    id='fr-post-reply'
                  >
                    Post reply
                  </button>
                </footer>
              </section>
            </div>
          </div>
        </main>

        <aside
          class='fr-context-pane'
          id='fr-context-pane'
          aria-label='Thread context'
        >
          <header class='fr-ctx-head'>
            <span id='fr-ctx-title'>Thread context</span>
            <button
              type='button'
              class='fr-drawer-close'
              data-action='close-context'
              aria-label='Close context panel'
            >
              <Icon
                name='x'
                size={16}
              />
            </button>
          </header>

          <div
            class='fr-ctx-body'
            id='fr-ctx-overview'
          >
            <section class='fr-ctx-section'>
              <div class='fr-ctx-label-row'>
                <h3>Outline</h3>
              </div>
              <nav
                class='fr-outline'
                id='fr-outline'
                aria-label='Thread sections'
              >
                <button
                  type='button'
                  class='fr-outline-btn'
                  data-jump-anchor='fr-thread-head'
                >
                  Original post
                </button>
                {solution ? (
                  <button
                    type='button'
                    class='fr-outline-btn is-solved'
                    data-jump-anchor='accepted-solution'
                  >
                    Accepted answer
                  </button>
                ) : null}
                <button
                  type='button'
                  class='fr-outline-btn'
                  data-jump-anchor='fr-replies-container'
                >
                  Replies ({totalReplies})
                </button>
                <button
                  type='button'
                  class='fr-outline-btn'
                  data-jump-anchor='fr-composer'
                >
                  Write reply
                </button>
              </nav>
            </section>

            <section class='fr-ctx-section'>
              <div class='fr-ctx-label-row'>
                <h3>Participants</h3>
                <span class='fr-ctx-count'>{participants.length}</span>
              </div>
              <div
                class='fr-participants'
                id='fr-participants'
              >
                {participants.map(({ member, count }) => (
                  <button
                    type='button'
                    class='fr-participant-row'
                    data-open-member={member.id}
                  >
                    <img
                      src={member.avatar}
                      alt={member.name}
                      class={
                        member.illustrated
                          ? 'fr-avatar sm is-illus'
                          : 'fr-avatar sm'
                      }
                    />
                    <span class='fr-p-copy'>
                      <strong>{member.name}</strong>
                      <span>{member.role ?? member.handle}</span>
                    </span>
                    <span class='fr-p-count'>{count}</span>
                  </button>
                ))}
              </div>
            </section>

            <section class='fr-ctx-section'>
              <div class='fr-ctx-label-row'>
                <h3>Related threads</h3>
              </div>
              <div
                class='fr-related'
                id='fr-related'
              >
                {initialThread.relatedIds.map((rid) => {
                  const target = INITIAL_THREADS.find((t) => t.id === rid)
                  if (!target) {
                    return null
                  }
                  return (
                    <button
                      type='button'
                      class='fr-related-row'
                      data-open-thread={target.id}
                    >
                      <span class='fr-rel-num'>{target.num}</span>
                      <span class='fr-rel-title'>{target.title}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section class='fr-ctx-section'>
              <div class='fr-ctx-label-row'>
                <h3>Topics</h3>
              </div>
              <div
                class='fr-tags'
                id='fr-ctx-tags'
              >
                {initialThread.tags.map((tag) => (
                  <button
                    type='button'
                    class='fr-tag-chip'
                    data-filter-tag={tag}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </section>

            <p class='fr-ctx-tip'>
              Press <code>F</code> for focus mode, <code>H</code> for
              answer, <code>↑/↓</code> to step threads, or <code>⌘K</code>{' '}
              for commands.
            </p>
          </div>

          <div
            class='fr-ctx-body'
            id='fr-ctx-profile'
            hidden
          />
        </aside>

        <div
          class='fr-popover'
          id='fr-react-popover'
          hidden
          role='menu'
          aria-label='Pick a reaction'
        >
          {REACTION_CHOICES.map((emoji) => (
            <button
              type='button'
              class='fr-emoji-opt'
              data-pick-emoji={emoji}
              aria-label={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>

        <div
          class='fr-alt-popover'
          id='fr-alt-popover'
          hidden
          role='dialog'
          aria-label='Image description'
        >
          <div class='fr-alt-head'>
            <span>Image description</span>
            <button
              type='button'
              id='fr-alt-close'
              aria-label='Close description'
            >
              <Icon
                name='x'
                size={13}
              />
            </button>
          </div>
          <p id='fr-alt-text' />
        </div>

        <div
          class='fr-modal-backdrop'
          id='fr-new-thread-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='fr-nt-heading'
        >
          <form
            class='fr-nt-box'
            id='fr-new-thread-form'
          >
            <div class='fr-nt-head'>
              <h3 id='fr-nt-heading'>New thread</h3>
              <button
                type='button'
                class='fr-nt-close'
                data-action='close-new-thread'
                aria-label='Close modal'
              >
                <Icon
                  name='x'
                  size={16}
                />
              </button>
            </div>

            <div class='fr-nt-body'>
              <div class='fr-nt-row'>
                <label class='fr-nt-field'>
                  <span>Channel</span>
                  <select id='fr-nt-channel'>
                    {CHANNELS.filter((c) => c.id !== 'all').map((c) => (
                      <option value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </label>

                <label class='fr-nt-field'>
                  <span>Format</span>
                  <select id='fr-nt-kind'>
                    <option value='discussion'>Discussion</option>
                    <option value='question'>Question</option>
                    <option value='rfc'>RFC</option>
                  </select>
                </label>
              </div>

              <input
                id='fr-nt-title'
                type='text'
                placeholder='Clear, specific title…'
                required
              />

              <textarea
                id='fr-nt-body'
                rows={5}
                placeholder='Write your post… supports **bold**, `code`, @mentions, and #1496 thread links.'
                required
              />

              <div class='fr-nt-code-toggle'>
                <button
                  type='button'
                  class='fr-nt-add-code'
                  id='fr-nt-add-code'
                >
                  <Icon
                    name='code'
                    size={13}
                  />
                  Attach code snippet
                </button>
              </div>

              <div
                class='fr-nt-code-fields'
                id='fr-nt-code-fields'
                hidden
              >
                <input
                  id='fr-nt-code-file'
                  type='text'
                  placeholder='filename.css'
                />
                <textarea
                  id='fr-nt-code-body'
                  rows={4}
                  placeholder='Paste snippet here…'
                />
              </div>
            </div>

            <div class='fr-nt-foot'>
              <button
                type='button'
                class='fr-nt-cancel'
                data-action='close-new-thread'
              >
                Cancel
              </button>
              <button
                type='submit'
                class='fr-submit-btn'
              >
                Publish thread
              </button>
            </div>
          </form>
        </div>

        <div
          class='fr-drawer-scrim'
          id='fr-drawer-scrim'
          hidden
        />

        <div
          class='fr-palette-backdrop'
          id='fr-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Command palette'
        >
          <div class='fr-palette-box'>
            <div class='fr-pal-input-row'>
              <Icon
                name='magnifying-glass'
                size={15}
              />
              <input
                id='fr-palette-input'
                type='text'
                placeholder='Jump to thread, channel, action, or audio…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div
              class='fr-pal-list'
              id='fr-palette-list'
            />
          </div>
        </div>

        <div
          id='forum-payload'
          hidden
          data-json={serializeInitialData()}
        />
      </div>
    </Window>
  )
}

export default ForumView
