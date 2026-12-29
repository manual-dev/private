import { jumpToTimestamp } from './Theater/browser.ts'
import * as css from './style.css'

import type { HangoutRoom } from './types.ts'

const TIMESTAMP_RE = /(\b\d{1,2}:\d{2}\b)/g

export function renderChatText(text: string) {
  const parts = text.split(TIMESTAMP_RE)
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <button
          key={`${part}-${idx}`}
          type='button'
          class={css.tsLink}
          data-jump-ts={part}
          title={`Jump timeline to ${part}`}
          onclick={jumpToTimestamp}
        >
          {part}
        </button>
      )
    }
    return part
  })
}

export function getRoomTotal(room: HangoutRoom): number {
  return room.viewers.length + room.quietCount + 1
}
