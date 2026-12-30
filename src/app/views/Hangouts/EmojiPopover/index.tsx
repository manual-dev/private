import * as browser from './browser.ts'
import * as css from './style.css'

const EMOJI_CATS = {
  React: [
    '👏',
    '❤️',
    '😂',
    '✨',
    '🔥',
    '🍿',
    '🥹',
    '🎧',
    '🙌',
    '😍',
    '🤯',
    '💯',
    '🫶',
    '👀',
    '😎',
    '🎉',
    '🫡',
    '💫'
  ],
  Cozy: [
    '☕',
    '🍵',
    '🌙',
    '🌧️',
    '🕯️',
    '📚',
    '🎶',
    '🎹',
    '🛋️',
    '🌃',
    '🌌',
    '⭐',
    '🌿',
    '🪐',
    '🍜',
    '🥐',
    '🎬',
    '📻'
  ],
  Symbols: [
    '✅',
    '❓',
    '💡',
    '⚡',
    '🔔',
    '📌',
    '🚀',
    '🌍',
    '🌊',
    '🏔️',
    '🎨',
    '⏳',
    '🏁',
    '💬',
    '👋',
    '👍',
    '🙏',
    '🤝'
  ]
} as const

export function EmojiPopover() {
  const categories = Object.keys(EMOJI_CATS) as Array<
    keyof typeof EMOJI_CATS
  >
  const firstCat = categories[0]

  return (
    <div
      class={css.popover}
      data-kind='emoji'
      id='hg-emoji-popover'
      hidden
      role='dialog'
      aria-label='Emoji picker'
      onload={browser.setupEmojiPopover}
    >
      <div
        class={css.epCats}
        id='hg-emoji-cats'
      >
        {categories.map((cat) => (
          <button
            key={cat}
            type='button'
            data-emoji-cat={cat}
            data-active={cat === firstCat ? 'true' : 'false'}
            onclick={browser.selectEmojiCategory}
          >
            {cat}
          </button>
        ))}
      </div>
      <div
        class={css.epGrid}
        id='hg-emoji-grid'
      >
        {categories.flatMap((cat) =>
          EMOJI_CATS[cat].map((emoji) => (
            <button
              key={`${cat}-${emoji}`}
              type='button'
              data-emoji-item='true'
              data-emoji-group={cat}
              data-pick-emoji={emoji}
              hidden={cat !== firstCat}
              onclick={browser.pickEmoji}
            >
              {emoji}
            </button>
          ))
        )}
      </div>
    </div>
  )
}
