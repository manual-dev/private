import { cx } from '../_internal/cx.ts'
import { Avatar as RuntimeAvatar } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface AvatarProps extends JsxProps {
  src?: string
  upload?: string
  alt: string
  initials?: string
  xs?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  xl?: boolean
  rounded?: boolean
  badge?: unknown
  class?: string
}

function deriveInitials(alt: string): string {
  const words = alt.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) {
    return '?'
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase()
  }

  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase()
}

export function Avatar({
  src,
  upload,
  alt,
  initials,
  xs = false,
  sm = false,
  md = false,
  lg = false,
  xl = false,
  rounded = false,
  badge,
  class: className,
  ...rest
}: AvatarProps): unknown {
  let sizeClass = css.md
  let pixelSize = 36

  if (xs) {
    sizeClass = css.xs
    pixelSize = 20
  } else if (sm) {
    sizeClass = css.sm
    pixelSize = 28
  } else if (lg) {
    sizeClass = css.lg
    pixelSize = 48
  } else if (xl) {
    sizeClass = css.xl
    pixelSize = 72
  } else if (md) {
    sizeClass = css.md
    pixelSize = 36
  }

  const hasMedia = Boolean(src || upload)
  const fallback = initials ?? deriveInitials(alt)

  return (
    <span
      {...rest}
      class={cx(
        css.root,
        sizeClass,
        rounded && css.rounded,
        className
      )}
    >
      {hasMedia ? (
        <RuntimeAvatar
          src={src}
          upload={upload}
          alt={alt}
          size={pixelSize}
          class={css.img}
        />
      ) : (
        <span
          role='img'
          aria-label={alt}
          class={css.fallback}
        >
          {fallback}
        </span>
      )}
      {badge ? <span class={css.badge}>{badge}</span> : null}
    </span>
  )
}
