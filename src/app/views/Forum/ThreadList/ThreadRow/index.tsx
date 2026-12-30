import { Avatar, Icon } from '#ui'

import * as css from './style.css'

export interface ThreadRowTopic {
  id: string
  num: string
  channel: string
  kind: 'discussion' | 'question' | 'rfc' | 'release'
  title: string
  preview: string
  time: string
  pinned: boolean
  solved: boolean
  unread: boolean
  saved: boolean
  votes: number
  replyCount: number
  tags: string[]
  authorId?: string
  authorName?: string
  participants: { avatar: string; illustrated: boolean }[]
}

function getKindIcon(kind: ThreadRowTopic['kind']): string {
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

function getKindLabel(kind: ThreadRowTopic['kind']): string {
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

export function ThreadRow({
  topic,
  channelLabel,
  href
}: {
  topic: ThreadRowTopic
  channelLabel: string
  href: string
}) {
  let statusLabel = 'Open'
  if (topic.solved) {
    statusLabel = 'Solved'
  } else if (topic.kind === 'rfc') {
    statusLabel = 'Review'
  }

  return (
    <a
      href={href}
      class={css.qRow}
      data-thread-id={topic.id}
      data-channel={topic.channel}
      data-kind={topic.kind}
      data-solved={topic.solved ? 'true' : 'false'}
      data-unread={topic.unread ? 'true' : 'false'}
      data-saved={topic.saved ? 'true' : 'false'}
    >
      <div class={css.qMain}>
        <div class={css.qTop}>
          <span
            class={css.qKind}
            data-kind={topic.kind}
          >
            <Icon
              name={getKindIcon(topic.kind)}
              size={12}
            />
            <span>{getKindLabel(topic.kind)}</span>
            <span class={css.qNum}>{topic.num}</span>
          </span>
          <span
            class={css.qDotSep}
            aria-hidden='true'
          >
            ·
          </span>
          <span class={css.qChannel}>{channelLabel}</span>
          {topic.pinned ? (
            <span
              class={css.qPin}
              title='Pinned thread'
            >
              <Icon
                name='push-pin-simple'
                weight='fill'
                size={11}
              />
              <span>Pinned</span>
            </span>
          ) : null}
          {topic.unread ? (
            <span
              class={css.qUnreadDot}
              title='Unread'
            />
          ) : null}
          <time class={css.qTime}>{topic.time}</time>
        </div>

        <strong class={css.qTitle}>{topic.title}</strong>
        <p class={css.qPreview}>{topic.preview}</p>

        <div class={css.qFoot}>
          <div
            class={css.qStack}
            aria-hidden='true'
          >
            {topic.participants.slice(0, 4).map((member) => (
              <Avatar
                src={member.avatar}
                alt=''
                data-illus={member.illustrated ? 'true' : 'false'}
              />
            ))}
          </div>
          {topic.authorName ? (
            <span class={css.qAuthor}>{topic.authorName}</span>
          ) : null}
          {topic.tags.slice(0, 3).map((tag) => (
            <span class={css.qTag}>#{tag}</span>
          ))}
        </div>
      </div>

      <div class={css.qMetaCol}>
        {topic.solved ? (
          <span
            class={css.qSolved}
            title={statusLabel}
          >
            <Icon
              name='check-circle'
              weight='fill'
              size={13}
            />
            <span>Solved</span>
          </span>
        ) : null}
        <div class={css.qStats}>
          <span
            class={css.qStat}
            title='Votes'
          >
            <Icon
              name='caret-up'
              weight='fill'
              size={11}
            />
            <span>{topic.votes}</span>
          </span>
          <span
            class={css.qStat}
            title='Replies'
            data-reply-count={topic.id}
          >
            <Icon
              name='chat-circle'
              size={12}
            />
            <span>{topic.replyCount}</span>
          </span>
        </div>
      </div>
    </a>
  )
}
