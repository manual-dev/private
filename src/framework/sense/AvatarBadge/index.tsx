import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface AvatarBadgeProps extends JsxProps {
  online?: boolean
  away?: boolean
  busy?: boolean
  offline?: boolean
  label?: string
  class?: string
}

export function AvatarBadge({
  online = false,
  away = false,
  busy = false,
  offline = false,
  label,
  class: className,
  ...rest
}: AvatarBadgeProps): unknown {
  let toneClass = css.online

  if (away) {
    toneClass = css.away
  } else if (busy) {
    toneClass = css.busy
  } else if (offline) {
    toneClass = css.offline
  } else if (online) {
    toneClass = css.online
  }

  return (
    <span
      {...rest}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      class={cx(css.root, toneClass, className)}
    />
  )
}
