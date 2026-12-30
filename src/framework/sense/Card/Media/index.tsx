import { cx } from '../../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../../jsx.ts'

export interface CardMediaProps extends JsxProps {
  src?: string
  alt?: string
  href?: string
  wide?: boolean
  classic?: boolean
  square?: boolean
  short?: boolean
  tall?: boolean
  badge?: unknown
  kicker?: unknown
  class?: string
}

export function CardMedia({
  src,
  alt = '',
  href,
  wide = false,
  classic = false,
  square = false,
  short = false,
  tall = false,
  badge,
  kicker,
  class: className,
  children,
  ...rest
}: CardMediaProps): unknown {
  let ratioClass = css.wide

  if (classic) {
    ratioClass = css.classic
  } else if (square) {
    ratioClass = css.square
  } else if (short) {
    ratioClass = css.short
  } else if (tall) {
    ratioClass = css.tall
  } else if (wide) {
    ratioClass = css.wide
  }

  const inner = (
    <>
      {src ? (
        <img
          src={src}
          alt={alt}
          class={css.img}
          loading='lazy'
        />
      ) : (
        children
      )}
      {kicker ? <div class={css.kicker}>{kicker}</div> : null}
      {badge ? <div class={css.badge}>{badge}</div> : null}
    </>
  )

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        class={cx(css.root, ratioClass, css.link, className)}
      >
        {inner}
      </a>
    )
  }

  return (
    <div
      {...rest}
      class={cx(css.root, ratioClass, className)}
    >
      {inner}
    </div>
  )
}
