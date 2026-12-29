import * as browser from './browser.ts'
import * as css from './style.css'

export function ReplySortBar({
  totalReplies,
  replySort,
  sortHrefs
}: {
  totalReplies: number
  replySort: 'oldest' | 'newest' | 'top'
  sortHrefs: { oldest: string; newest: string; top: string }
}) {
  return (
    <div class={css.repliesBar}>
      <span id='fr-replies-label'>
        {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}
      </span>
      <span
        class={css.repliesLine}
        aria-hidden='true'
      />
      <div class={css.replySorts}>
        <button
          type='button'
          class={css.sortChip}
          id='fr-collapse-all'
          onclick={browser.collapseAll}
        >
          Collapse all
        </button>
        <a
          href={sortHrefs.oldest}
          class={css.sortChip}
          data-reply-sort='oldest'
          data-active={replySort === 'oldest' ? 'true' : undefined}
        >
          Oldest
        </a>
        <a
          href={sortHrefs.newest}
          class={css.sortChip}
          data-reply-sort='newest'
          data-active={replySort === 'newest' ? 'true' : undefined}
        >
          Newest
        </a>
        <a
          href={sortHrefs.top}
          class={css.sortChip}
          data-reply-sort='top'
          data-active={replySort === 'top' ? 'true' : undefined}
        >
          Top
        </a>
      </div>
    </div>
  )
}
