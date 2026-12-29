import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { CardBody } from './Body/index.tsx'
export { CardDescription } from './Description/index.tsx'
export { CardFooter } from './Footer/index.tsx'
export { CardHeader } from './Header/index.tsx'
export { CardTitle } from './Title/index.tsx'

export type { CardBodyProps } from './Body/index.tsx'
export type { CardDescriptionProps } from './Description/index.tsx'
export type { CardFooterProps } from './Footer/index.tsx'
export type { CardHeaderProps } from './Header/index.tsx'
export type { CardTitleProps } from './Title/index.tsx'

export type CardVariant = 'flat' | 'raised' | 'interactive' | 'ghost'

export interface CardProps extends JsxProps {
  as?: 'div' | 'article' | 'section'
  variant?: CardVariant
  href?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
  class?: string
}

const VARIANT_CLASS: Record<CardVariant, string> = {
  flat: css.flat,
  raised: css.raised,
  interactive: css.interactive,
  ghost: css.ghost
}

const PAD_CLASS = {
  none: css.padNone,
  sm: css.padSm,
  md: css.padMd,
  lg: css.padLg
}

export function Card({
  as = 'div',
  variant = 'raised',
  href,
  padding = 'none',
  class: className,
  children,
  ...rest
}: CardProps): unknown {
  const classes = cx(
    css.root,
    VARIANT_CLASS[variant],
    PAD_CLASS[padding],
    className
  )

  if (href) {
    return (
      <a {...rest} href={href} class={cx(classes, css.link)}>
        {children}
      </a>
    )
  }

  const Tag = as

  return (
    <Tag {...rest} class={classes}>
      {children}
    </Tag>
  )
}
