import { cx } from '../_internal/cx.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface ColorSwatchProps extends JsxProps {
  color: string
  label: string
  selected?: boolean
  size?: 'sm' | 'md' | 'lg'
  href?: string
  class?: string
}

export function ColorSwatch({
  color,
  label,
  selected = false,
  size = 'md',
  href,
  class: className,
  ...rest
}: ColorSwatchProps): unknown {
  const classes = cx(
    css.root,
    size === 'sm' && css.sm,
    size === 'lg' && css.lg,
    selected && css.selected,
    className
  )
  const style = `background:${color}`

  if (href) {
    return (
      <a
        {...rest}
        href={href}
        aria-label={label}
        aria-current={selected ? 'true' : undefined}
        title={label}
        class={classes}
        style={style}
      />
    )
  }

  return (
    <span
      {...rest}
      role='img'
      aria-label={label}
      title={label}
      class={classes}
      style={style}
    />
  )
}
