import { cx } from '../_internal/cx.ts'
import { Avatar as RuntimeAvatar } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarShape = 'circle' | 'rounded'

export interface AvatarProps extends JsxProps {
  src?: string
  upload?: string
  alt: string
  initials?: string
  size?: AvatarSize
  shape?: AvatarShape
  badge?: unknown
  class?: string
}

const PIXEL_SIZE: Record<AvatarSize, number> = {
  xs: 20,
  sm: 28,
  md: 36,
  lg: 48,
  xl: 72
}

const SIZE_CLASS: Record<AvatarSize, string> = {
  xs: css.xs,
  sm: css.sm,
  md: css.md,
  lg: css.lg,
  xl: css.xl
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
  size = 'md',
  shape = 'circle',
  badge,
  class: className,
  ...rest
}: AvatarProps): unknown {
  const hasMedia = Boolean(src || upload)
  const fallback = initials ?? deriveInitials(alt)

  return (
    <span
      {...rest}
      class={cx(
        css.root,
        SIZE_CLASS[size],
        shape === 'rounded' && css.rounded,
        className
      )}
    >
      {hasMedia ? (
        <RuntimeAvatar
          src={src}
          upload={upload}
          alt={alt}
          size={PIXEL_SIZE[size]}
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
