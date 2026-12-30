import { Form } from '#ui'

import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const REACTION_CHOICES = ['☕', '✨', '👍', '💡', '🎯', '🔥']

export function ReactionPickerPopover() {
  return (
    <div onload={browser.setupReactionPicker}>
      <div
        class={css.popover}
        id='fr-react-popover'
        hidden
        role='menu'
        aria-label='Pick a reaction'
      >
        {REACTION_CHOICES.map((emoji) => (
          <button
            type='button'
            class={css.emojiOpt}
            data-pick-emoji={emoji}
            aria-label={`React with ${emoji}`}
            onclick={browser.pickEmoji}
          >
            {emoji}
          </button>
        ))}
      </div>

      <Form
        action={api.addForumReaction}
        id='fr-react-form'
        hidden
      >
        <input
          type='hidden'
          name='targetType'
          id='fr-react-target-type'
          value='thread'
        />
        <input
          type='hidden'
          name='targetId'
          id='fr-react-target-id'
          value=''
        />
        <input
          type='hidden'
          name='emoji'
          id='fr-react-emoji'
          value=''
        />
      </Form>
    </div>
  )
}
