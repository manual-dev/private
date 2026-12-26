import { tokenizeMessageText } from './data.ts'
import * as css from './style.css'

export function getPresenceClass(presence: string): string {
  if (presence === 'Active') return 'is-active'
  if (presence === 'Deep focus') return 'is-focus'
  if (presence === 'In a huddle') return 'is-huddle'
  return 'is-away'
}

export function renderRichText(text: string) {
  const tokens = tokenizeMessageText(text)
  return tokens.map((tok, idx) => {
    if (tok.type === 'code') {
      return <code key={`c-${idx}`}>{tok.value}</code>
    }
    if (tok.type === 'mention') {
      return (
        <button
          key={`m-${idx}`}
          type='button'
          class={css.inlineRef}
          data-mention-handle={tok.value}
        >
          {tok.value}
        </button>
      )
    }
    if (tok.type === 'channel') {
      return (
        <button
          key={`h-${idx}`}
          type='button'
          class={css.inlineRef}
          data-jump-channel={tok.value.slice(1)}
        >
          {tok.value}
        </button>
      )
    }
    return tok.value
  })
}
