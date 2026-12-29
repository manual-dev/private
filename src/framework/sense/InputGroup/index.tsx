import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface InputGroupProps extends JsxProps {
  prefix?: unknown
  suffix?: unknown
  class?: string
}

export function InputGroup({
  prefix,
  suffix,
  class: className,
  children,
  ...rest
}: InputGroupProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.root,
        Boolean(prefix) && Boolean(suffix)
          ? css.both
          : prefix
            ? css.withPrefix
            : suffix
              ? css.withSuffix
              : undefined,
        className
      )}
    >
      {prefix ? <span class={css.addon}>{prefix}</span> : null}
      <div class={css.control}>{children}</div>
      {suffix ? <span class={css.addon}>{suffix}</span> : null}
    </div>
  )
}
