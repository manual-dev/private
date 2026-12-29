import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type LinkVariant = 'inline' | 'subtle' | 'muted' | 'accent'

export interface LinkProps extends JsxProps {
  href: string
  variant?: LinkVariant
  external?: boolean
  underline?: 'always' | 'hover' | 'none'
  class?: string
}

const VARIANT_CLASS: Record<LinkVariant, string> = {
  inline: css.inline,
  subtle: css.subtle,
  muted: css.muted,
  accent: css.accent
}

export function Link({
  href,
  variant = 'inline',
  external = false,
  underline,
  class: className,
  children,
  ...rest
}: LinkProps): unknown {
  return (
    <a
      {...rest}
      href={href}
      rel={external ? 'noopener noreferrer' : rest.rel}
      target={external ? '_blank' : rest.target}
      class={cx(
        css.root,
        VARIANT_CLASS[variant],
        underline === 'always' && css.uAlways,
        underline === 'hover' && css.uHover,
        underline === 'none' && css.uNone,
        className
      )}
    >
      {children}
      {external ? (
        <span class={css.ext} aria-label='(opens in new tab)'>
          <Icon name='arrow-up-right' size={12} />
        </span>
      ) : null}
    </a>
  )
}
