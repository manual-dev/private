import { Icon } from '#ui'
import * as api from './api.ts'
import * as css from './style.css'

export function ArrivalsBanner({ count }: { count: number }) {
  if (count <= 0) {
    return null
  }
  return (
    <div class={css.arrivalAnchor}>
      <button
        action={api.revealSocialArrivals}
        class={css.arrivalPill}
        id='soc-arrival-pill'
      >
        <Icon
          name='arrow-up'
          size={13}
        />
        <span>
          {count} new {count === 1 ? 'note' : 'notes'}
        </span>
      </button>
    </div>
  )
}
