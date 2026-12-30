import * as css from './style.css'
import { Icon } from '../../../ui/index.ts'
import { cx } from '../../_internal/cx.ts'
import { handleDialogCloseButton } from '../browser.ts'

import type { JsxProps } from '../../../jsx.ts'

export interface DialogHeaderProps extends JsxProps {
  titleId: string
  title: string
  description?: string
  descriptionId?: string
  closable?: boolean
  class?: string
}

export function DialogHeader({
  titleId,
  title,
  description,
  descriptionId,
  closable = true,
  class: className,
  ...rest
}: DialogHeaderProps): unknown {
  return (
    <header
      {...rest}
      class={cx(css.header, className)}
    >
      <div class={css.headCopy}>
        <h2
          id={titleId}
          class={css.title}
        >
          {title}
        </h2>
        {description ? (
          <p
            id={descriptionId}
            class={css.desc}
          >
            {description}
          </p>
        ) : null}
      </div>
      {closable ? (
        <button
          type='button'
          class={css.close}
          aria-label='Close dialog'
          onclick={handleDialogCloseButton}
        >
          <Icon
            name='x'
            size={16}
          />
        </button>
      ) : null}
    </header>
  )
}
