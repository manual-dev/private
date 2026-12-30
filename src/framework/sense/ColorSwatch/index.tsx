import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ColorSwatchProps extends JsxProps {
  /** CSS custom property name like '--accent' or '--bg-app' rendered via token CSS rules. */
  token?: string
  label: string
  selected?: boolean
  sm?: boolean
  md?: boolean
  lg?: boolean
  accent?: boolean
  done?: boolean
  warn?: boolean
  del?: boolean
  surface?: boolean
  panel?: boolean
  canvas?: boolean
  ink?: boolean
  href?: string
  class?: string
}

export function ColorSwatch({
  token,
  label,
  selected = false,
  sm = false,
  md = false,
  lg = false,
  accent = false,
  done = false,
  warn = false,
  del = false,
  surface = false,
  panel = false,
  canvas = false,
  ink = false,
  href,
  class: className,
  ...rest
}: ColorSwatchProps): unknown {
  let presetClass: string | undefined

  if (accent) {
    presetClass = css.accent
  } else if (done) {
    presetClass = css.done
  } else if (warn) {
    presetClass = css.warn
  } else if (del) {
    presetClass = css.del
  } else if (surface) {
    presetClass = css.surface
  } else if (panel) {
    presetClass = css.panel
  } else if (canvas) {
    presetClass = css.canvas
  } else if (ink) {
    presetClass = css.ink
  }

  let sizeClass: string | undefined

  if (sm) {
    sizeClass = css.sm
  } else if (lg) {
    sizeClass = css.lg
  } else if (md) {
    sizeClass = css.md
  }

  const classes = cx(
    css.root,
    sizeClass,
    presetClass,
    selected && css.selected,
    className
  )

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        data-swatch-token={token}
        aria-label={label}
        aria-current={selected ? 'true' : undefined}
        title={label}
        class={classes}
      />
    )
  }

  return (
    <span
      {...rest}
      role='img'
      data-swatch-token={token}
      aria-label={label}
      title={label}
      class={classes}
    />
  )
}
