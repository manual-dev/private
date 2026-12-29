import { Icon } from '#ui'

import { toggleThreadReaction, toggleThreadVote } from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export interface OpReaction {
  emoji: string
  count: number
  active: boolean
}

export function OpActionBar({
  threadId,
  votes,
  upvoted,
  reactions
}: {
  threadId: string
  votes: number
  upvoted: boolean
  reactions: OpReaction[]
}) {
  return (
    <div
      class={css.actions}
      id='fr-op-actions'
      data-actions='true'
    >
      <button
        action={toggleThreadVote}
        data={{ threadId }}
        class={css.actVote}
        data-action='vote-op'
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
          action={toggleThreadReaction}
          data={{ threadId, emoji: react.emoji }}
          class={css.actReact}
          data-action='toggle-op-reaction'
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
        data-target-op='true'
        data-thread-id={threadId}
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
        onclick={browser.replyToOp}
      >
        Reply
      </button>
    </div>
  )
}
