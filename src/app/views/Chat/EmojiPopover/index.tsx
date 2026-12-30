import { Form } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

const QUICK_EMOJIS = ['☕', '✨', '👍', '🔥', '✅', '👀']
const EMOJI_CATS: Record<string, string[]> = {
  React: [
    '☕',
    '✨',
    '👍',
    '🔥',
    '✅',
    '👀',
    '❤️',
    '👏',
    '🙌',
    '🚀',
    '💡',
    '🎯'
  ],
  Studio: [
    '🎨',
    '📐',
    '🎧',
    '⌨️',
    '📝',
    '📎',
    '📌',
    '🗂️',
    '⚡',
    '🌙',
    '☀️',
    '🔍'
  ]
}

export function EmojiPopover() {
  return (
    <>
      <Form
        action={api.addReaction}
        id='ch-react-form'
        hidden
      >
        <input
          type='hidden'
          name='messageId'
          id='ch-react-message-id'
          value=''
        />
        <input
          type='hidden'
          name='emoji'
          id='ch-react-emoji'
          value=''
        />
      </Form>

      <div
        class={css.emojiPop}
        id='ch-emoji-pop'
        hidden
        onload={browser.setupEmojiPopover}
      >
        <div class={css.epQuick}>
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type='button'
              data-pick-emoji={em}
              onclick={browser.pickEmoji}
            >
              {em}
            </button>
          ))}
        </div>
        {Object.entries(EMOJI_CATS).map(([cat, list]) => (
          <div
            key={cat}
            class={css.epCat}
          >
            <span>{cat}</span>
            <div class={css.epGrid}>
              {list.map((em) => (
                <button
                  key={em}
                  type='button'
                  data-pick-emoji={em}
                  onclick={browser.pickEmoji}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
