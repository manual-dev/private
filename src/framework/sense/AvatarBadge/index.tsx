import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type AvatarBadgeTone = 'online' | 'away' | 'busy' | 'offline'

export interface AvatarBadgeProps extends JsxProps {
  tone?: AvatarBadgeTone
  label?: string
  class?: string
}

const TONE_CLASS: Record<AvatarBadgeTone, string> = {
  online: css.online,
  away: css.away,
  busy: css.busy,
  offline: css.offline
}

export function AvatarBadge({
  tone = 'online',
  label,
  class: className,
  ...rest
}: AvatarBadgeProps): unknown {
  return (
    <span
      {...rest}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      class={cx(css.root, TONE_CLASS[tone], className)}
    />
  )
}
