import { Icon } from '#ui'

import {
  toggleReplyReaction,
  toggleReplySolution,
  toggleReplyVote
} from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface ReplyReactionItem {
  emoji: string
  count: number
  active: boolean
}

export function ReplyActions({
  threadId,
  replyId,
  votes,
  upvoted,
  isSolution,
  reactions,
  hasChildren,
  descendantLabel
}: {
  threadId: string
  replyId: string
  votes: number
  upvoted: boolean
  isSolution: boolean
  reactions: ReplyReactionItem[]
  hasChildren: boolean
  descendantLabel: string
}) {
  return (
    <div
      class={css.actions}
      data-actions='true'
    >
      <button
        action={toggleReplyVote}
        data={{ replyId }}
        class={css.actVote}
        data-action='vote-reply'
        data-reply-id={replyId}
        aria-pressed={upvoted ? 'true' : 'false'}
      >
        <Icon
          name='caret-up'
          weight='fill'
          size={12}
        />
        <span>{votes}</span>
      </button>
      {reactions.map((react) => (
        <button
          action={toggleReplyReaction}
          data={{ replyId, emoji: react.emoji }}
          class={css.actReact}
          data-action='toggle-reaction'
          data-reply-id={replyId}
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
        data-reply-id={replyId}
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
        data-reply-id={replyId}
        onclick={browser.inlineReply}
      >
        Reply
      </button>
      <button
        type='button'
        class={css.actPlain}
        data-action='quote-reply'
        data-reply-id={replyId}
        onclick={browser.quoteReply}
      >
        Quote
      </button>
      <button
        action={toggleReplySolution}
        data={{ threadId, replyId }}
        class={css.actPlain}
        data-variant={isSolution ? 'solution' : undefined}
        data-action='mark-solution'
        data-reply-id={replyId}
      >
        {isSolution ? 'Unmark answer' : 'Mark answer'}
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
  )
}
