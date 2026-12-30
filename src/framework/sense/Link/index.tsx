import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface LinkProps extends JsxProps {
  href: string
  inline?: boolean
  subtle?: boolean
  muted?: boolean
  accent?: boolean
  external?: boolean
  underlineAlways?: boolean
  underlineHover?: boolean
  plain?: boolean
  class?: string
}

export function Link({
  href,
  inline = false,
  subtle = false,
  muted = false,
  accent = false,
  external = false,
  underlineAlways = false,
  underlineHover = false,
  plain = false,
  class: className,
  children,
  ...rest
}: LinkProps): unknown {
  let variantClass = css.inline

  if (subtle) {
    variantClass = css.subtle
  } else if (muted) {
    variantClass = css.muted
  } else if (accent) {
    variantClass = css.accent
  } else if (inline) {
    variantClass = css.inline
  }

  let underlineClass: string | undefined

  if (plain) {
    underlineClass = css.uNone
  } else if (underlineAlways) {
    underlineClass = css.uAlways
  } else if (underlineHover) {
    underlineClass = css.uHover
  }

  return (
    <a
      {...rest}
      href={href}
      rel={external ? 'noopener noreferrer' : rest.rel}
      target={external ? '_blank' : rest.target}
      class={cx(css.root, variantClass, underlineClass, className)}
    >
      {children}
      {external ? (
        <span
          class={css.ext}
          aria-label='(opens in new tab)'
        >
          <Icon
            name='arrow-up-right'
            size={12}
          />
        </span>
      ) : null}
    </a>
  )
}
