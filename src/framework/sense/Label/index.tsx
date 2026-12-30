import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LabelProps extends JsxProps {
  htmlFor?: string
  required?: boolean
  class?: string
}

export function Label({
  htmlFor,
  required = false,
  class: className,
  children,
  ...rest
}: LabelProps): unknown {
  return (
    <label
      {...rest}
      for={htmlFor}
      class={cx(css.root, className)}
    >
      <span>{children}</span>
      {required ? (
        <span
          class={css.req}
          aria-hidden='true'
        >
          *
        </span>
      ) : null}
    </label>
  )
}
