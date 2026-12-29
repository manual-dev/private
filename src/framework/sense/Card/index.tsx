import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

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

export interface CardHeaderProps extends JsxProps {
  action?: unknown
  class?: string
}

export function CardHeader({
  action,
  class: className,
  children,
  ...rest
}: CardHeaderProps): unknown {
  return (
    <div {...rest} class={cx(css.header, action ? css.headerSplit : undefined, className)}>
      <div class={css.headerCopy}>{children}</div>
      {action ? <div class={css.headerAction}>{action}</div> : null}
    </div>
  )
}

export interface CardTitleProps extends JsxProps {
  as?: 'h2' | 'h3' | 'h4'
  class?: string
}

export function CardTitle({
  as = 'h3',
  class: className,
  children,
  ...rest
}: CardTitleProps): unknown {
  const Tag = as

  return (
    <Tag {...rest} class={cx(css.title, className)}>
      {children}
    </Tag>
  )
}

export interface CardDescriptionProps extends JsxProps {
  class?: string
}

export function CardDescription({
  class: className,
  children,
  ...rest
}: CardDescriptionProps): unknown {
  return (
    <p {...rest} class={cx(css.desc, className)}>
      {children}
    </p>
  )
}

export interface CardBodyProps extends JsxProps {
  class?: string
}

export function CardBody({
  class: className,
  children,
  ...rest
}: CardBodyProps): unknown {
  return (
    <div {...rest} class={cx(css.body, className)}>
      {children}
    </div>
  )
}

export interface CardFooterProps extends JsxProps {
  align?: 'start' | 'end' | 'between'
  class?: string
}

export function CardFooter({
  align = 'end',
  class: className,
  children,
  ...rest
}: CardFooterProps): unknown {
  return (
    <div
      {...rest}
      class={cx(
        css.footer,
        align === 'start' && css.footStart,
        align === 'between' && css.footBetween,
        className
      )}
    >
      {children}
    </div>
  )
}
