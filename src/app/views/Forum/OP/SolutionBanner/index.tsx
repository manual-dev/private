import { Icon } from '#ui'

import * as browser from './browser.ts'
import * as css from './style.css'

export function OpSolutionBanner({
  solutionExcerpt,
  solutionAuthorName
}: {
  solutionExcerpt?: string
  solutionAuthorName?: string
}) {
  return (
    <div
      class={css.solutionSummary}
      id='fr-solution-summary'
      hidden={!solutionExcerpt || !solutionAuthorName}
    >
      <div class={css.solHead}>
        <span class={css.solLabel}>
          <Icon
            name='check-circle'
            weight='fill'
            size={13}
          />
          Accepted answer
          {solutionAuthorName ? ` · ${solutionAuthorName}` : ''}
        </span>
        <button
          type='button'
          class={css.solJump}
          data-action='jump-solution'
          onclick={browser.jumpToSolution}
        >
          Jump to reply
          <Icon
            name='arrow-right'
            size={12}
          />
        </button>
      </div>
      <p id='fr-sol-excerpt'>{solutionExcerpt ?? ''}</p>
    </div>
  )
}
