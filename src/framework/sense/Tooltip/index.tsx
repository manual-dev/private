import { cx } from '../_internal/cx.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface TooltipProps extends JsxProps {
  id: string
  content: string
  /** Show tooltip above the trigger (default). */
  top?: boolean
  /** Show tooltip below the trigger. */
  bottom?: boolean
  /** Show tooltip at the inline-start side of the trigger. */
  start?: boolean
  /** Show tooltip at the inline-end side of the trigger. */
  end?: boolean
  class?: string
}

export function Tooltip({
  id,
  content,
  top = false,
  bottom = false,
  start = false,
  end = false,
  class: className,
  children,
  ...rest
}: TooltipProps): unknown {
  let placementClass = css.top

  if (bottom) {
    placementClass = css.bottom
  } else if (start) {
    placementClass = css.start
  } else if (end) {
    placementClass = css.end
  } else if (top) {
    placementClass = css.top
  }

  return (
    <span
      {...rest}
      class={cx(css.wrap, className)}
    >
      <span
        class={css.trigger}
        aria-describedby={id}
        data-tooltip-id={id}
        onpointerenter={browser.showTooltip}
        onpointerleave={browser.hideTooltip}
        onfocusin={browser.showTooltip}
        onfocusout={browser.hideTooltip}
        onkeydown={browser.handleTooltipKeydown}
      >
        {children}
      </span>
      <span
        id={id}
        popover='manual'
        role='tooltip'
        class={cx(css.tip, placementClass)}
      >
        {content}
      </span>
    </span>
  )
}
