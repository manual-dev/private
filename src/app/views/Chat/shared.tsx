import { buildChatHref } from './query.ts'
import * as css from './style.css'
import { tokenizeMessageText } from './utils.ts'

import type { ChatQueryState } from './query.ts'

export function getPresenceClass(presence: string): string {
  if (presence === 'Active') {
    return 'active'
  }
  if (presence === 'Deep focus') {
    return 'focus'
  }
  if (presence === 'In a huddle') {
    return 'huddle'
  }
  return 'away'
}

export function renderRichText(
  text: string,
  convId?: string,
  query?: ChatQueryState
) {
  const tokens = tokenizeMessageText(text)
  return tokens.map((tok, idx) => {
    if (tok.type === 'code') {
      return <code key={`c-${idx}`}>{tok.value}</code>
    }
    if (tok.type === 'mention') {
      const href =
        convId && query
          ? buildChatHref(convId, query, { panel: 'people' })
          : `/chat?panel=people`
      return (
        <a
          key={`m-${idx}`}
          href={href}
          class={css.inlineRef}
          data-mention-handle={tok.value}
        >
          {tok.value}
        </a>
      )
    }
    if (tok.type === 'channel') {
      const slug = tok.value.slice(1).toLowerCase()
      return (
        <a
          key={`h-${idx}`}
          href={`/chat/${encodeURIComponent(slug)}`}
          class={css.inlineRef}
          data-jump-channel={slug}
        >
          {tok.value}
        </a>
      )
    }
    return tok.value
  })
}
