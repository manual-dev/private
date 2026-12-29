import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface AttentionItem {
  id: string
  tone?: 'warn' | 'del' | 'accent'
  title: string
  detail?: string
  href?: string
  actionLabel?: string
}

export interface AttentionStripProps extends JsxProps {
  items: readonly AttentionItem[]
  class?: string
}

export function AttentionStrip({
  items,
  class: className,
  ...rest
}: AttentionStripProps): unknown {
  if (items.length === 0) {
    return null
  }

  return (
    <ul {...rest} class={cx(css.root, className)}>
      {items.map((item) => (
        <li
          key={item.id}
          class={cx(
            css.item,
            item.tone === 'del' && css.del,
            item.tone === 'accent' && css.accent
          )}
        >
          <span class={css.icon} aria-hidden='true'>
            <Icon
              name={item.tone === 'del' ? 'warning-circle' : item.tone === 'accent' ? 'info' : 'warning'}
              size={15}
            />
          </span>
          <span class={css.copy}>
            <strong class={css.title}>{item.title}</strong>
            {item.detail ? <span class={css.detail}>{item.detail}</span> : null}
          </span>
          {item.href ? (
            <a href={item.href} class={css.link}>
              {item.actionLabel ?? 'View'}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
