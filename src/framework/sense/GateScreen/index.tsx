import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface GateScreenProps extends JsxProps {
  icon?: string
  eyebrow?: string
  title: string
  description?: string
  actions?: unknown
  class?: string
}

export function GateScreen({
  icon = 'lock-simple',
  eyebrow,
  title,
  description,
  actions,
  class: className,
  children,
  ...rest
}: GateScreenProps): unknown {
  return (
    <section
      {...rest}
      class={cx(css.root, className)}
    >
      <div class={css.panel}>
        {icon ? (
          <span
            class={css.icon}
            aria-hidden='true'
          >
            <Icon
              name={icon}
              size={22}
            />
          </span>
        ) : null}
        {eyebrow ? <p class={css.eyebrow}>{eyebrow}</p> : null}
        <h1 class={css.title}>{title}</h1>
        {description ? <p class={css.desc}>{description}</p> : null}
        {children}
        {actions ? <div class={css.actions}>{actions}</div> : null}
      </div>
    </section>
  )
}
