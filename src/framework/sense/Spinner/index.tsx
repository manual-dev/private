import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface SpinnerProps extends JsxProps {
  sm?: boolean
  md?: boolean
  lg?: boolean
  label?: string
  class?: string
}

export function Spinner({
  sm = false,
  md = false,
  lg = false,
  label = 'Loading…',
  class: className,
  ...rest
}: SpinnerProps): unknown {
  let sizeClass: string | undefined

  if (sm) {
    sizeClass = css.sm
  } else if (lg) {
    sizeClass = css.lg
  } else if (md) {
    sizeClass = undefined
  }

  return (
    <span
      {...rest}
      role='status'
      aria-label={label}
      class={cx(css.root, sizeClass, className)}
    />
  )
}
