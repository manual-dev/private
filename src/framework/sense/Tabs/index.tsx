import { cx } from '../_internal/cx.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TabItem {
  id: string
  label: string
  badge?: string | number
  content: unknown
  disabled?: boolean
}

export interface TabsProps extends JsxProps {
  id: string
  ariaLabel: string
  items: readonly TabItem[]
  defaultActiveId?: string
  underline?: boolean
  pill?: boolean
  class?: string
}

export function Tabs({
  id,
  ariaLabel,
  items,
  defaultActiveId,
  underline = false,
  pill = false,
  class: className,
  ...rest
}: TabsProps): unknown {
  const activeId = defaultActiveId ?? items[0]?.id
  const isPill = pill && !underline

  return (
    <div
      {...rest}
      data-sense-tabs=''
      class={cx(css.root, className)}
    >
      <div
        role='tablist'
        aria-label={ariaLabel}
        class={cx(css.list, isPill && css.pillList)}
      >
        {items.map((item) => {
          const selected = item.id === activeId
          const tabId = `${id}-tab-${item.id}`
          const panelId = `${id}-panel-${item.id}`

          return (
            <button
              key={item.id}
              id={tabId}
              type='button'
              role='tab'
              aria-selected={String(selected)}
              aria-controls={panelId}
              tabindex={selected ? 0 : -1}
              disabled={item.disabled}
              onclick={browser.handleTabClick}
              onkeydown={browser.handleTabKeydown}
              class={cx(css.tab, isPill && css.pillTab)}
            >
              <span>{item.label}</span>
              {item.badge !== undefined ? (
                <span class={css.badge}>{item.badge}</span>
              ) : null}
            </button>
          )
        })}
      </div>
      {items.map((item) => {
        const selected = item.id === activeId
        const tabId = `${id}-tab-${item.id}`
        const panelId = `${id}-panel-${item.id}`

        return (
          <div
            key={item.id}
            id={panelId}
            role='tabpanel'
            aria-labelledby={tabId}
            hidden={!selected}
            tabindex={0}
            class={css.panel}
          >
            {item.content}
          </div>
        )
      })}
    </div>
  )
}
