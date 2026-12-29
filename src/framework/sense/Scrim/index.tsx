import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ScrimProps extends JsxProps {
  open?: boolean
  label?: string
  class?: string
}

export function Scrim({
  open = false,
  label = 'Dismiss panel',
  class: className,
  ...rest
}: ScrimProps): unknown {
  return (
    <button
      {...rest}
      type='button'
      class={cx(css.root, className)}
      aria-label={label}
      hidden={!open}
    />
  )
}
