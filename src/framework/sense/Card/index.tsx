import * as css from './style.css'
import { cx } from '../_internal/cx.ts'

import type { JsxProps } from '../../jsx.ts'

export { CardActions } from './Actions/index.tsx'
export { CardBody } from './Body/index.tsx'
export { CardDescription } from './Description/index.tsx'
export { CardFooter } from './Footer/index.tsx'
export { CardHeader } from './Header/index.tsx'
export { CardMedia } from './Media/index.tsx'
export { CardMeta } from './Meta/index.tsx'
export { CardTitle } from './Title/index.tsx'

export type { CardActionsProps } from './Actions/index.tsx'
export type { CardBodyProps } from './Body/index.tsx'
export type { CardDescriptionProps } from './Description/index.tsx'
export type { CardFooterProps } from './Footer/index.tsx'
export type { CardHeaderProps } from './Header/index.tsx'
export type { CardMediaProps } from './Media/index.tsx'
export type { CardMetaProps } from './Meta/index.tsx'
export type { CardTitleProps } from './Title/index.tsx'

export interface CardProps extends JsxProps {
  article?: boolean
  section?: boolean
  flat?: boolean
  raised?: boolean
  interactive?: boolean
  ghost?: boolean
  featured?: boolean
  horizontal?: boolean
  compact?: boolean
  padSm?: boolean
  padMd?: boolean
  padLg?: boolean
  href?: string
  class?: string
}

export function Card({
  article = false,
  section = false,
  flat = false,
  raised = false,
  interactive = false,
  ghost = false,
  featured = false,
  horizontal = false,
  compact = false,
  padSm = false,
  padMd = false,
  padLg = false,
  href,
  class: className,
  children,
  ...rest
}: CardProps): unknown {
  let variantClass = css.raised

  if (flat) {
    variantClass = css.flat
  } else if (interactive) {
    variantClass = css.interactive
  } else if (ghost) {
    variantClass = css.ghost
  } else if (featured) {
    variantClass = css.featured
  } else if (raised) {
    variantClass = css.raised
  }

  let padClass = css.padNone

  if (padSm) {
    padClass = css.padSm
  } else if (padMd) {
    padClass = css.padMd
  } else if (padLg) {
    padClass = css.padLg
  }

  const classes = cx(
    css.root,
    variantClass,
    padClass,
    horizontal && css.horizontal,
    compact && css.compact,
    className
  )

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        class={cx(classes, css.link)}
      >
        {children}
      </a>
    )
  }

  let Tag: 'article' | 'section' | 'div' = 'div'
  if (article) {
    Tag = 'article'
  } else if (section) {
    Tag = 'section'
  }

  return (
    <Tag
      {...rest}
      class={classes}
    >
      {children}
    </Tag>
  )
}
