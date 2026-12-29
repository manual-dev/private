import { Icon } from '#ui'

import { toggleThreadUnread } from './api.ts'
import * as css from './style.css'

export interface OpHeaderThread {
  id: string
  num: string
  kind: 'discussion' | 'question' | 'rfc' | 'release'
  title: string
  views: string
  readTime: string
  updatedLabel: string
  pinned: boolean
  unread: boolean
}

function getKindIcon(kind: OpHeaderThread['kind']): string {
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

function getKindLabel(kind: OpHeaderThread['kind']): string {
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

export function OpHeader({
  thread,
  channelLabel,
  totalReplies
}: {
  thread: OpHeaderThread
  channelLabel: string
  totalReplies: number
}) {
  return (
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
        <span>{channelLabel}</span>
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

      <h1 id='fr-thread-title' data-vt-title={`forum:${thread.id}`}>
        {thread.title}
      </h1>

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
          action={toggleThreadUnread}
          data={{ threadId: thread.id }}
          class={css.metaReadToggle}
          id='fr-toggle-unread'
          data-unread={thread.unread ? 'true' : 'false'}
        >
          {thread.unread ? 'Mark read' : 'Mark unread'}
        </button>
      </div>
    </header>
  )
}
