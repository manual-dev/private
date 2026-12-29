import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import { handleCopyClick } from './browser.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface CopyButtonProps extends JsxProps {
  value: string
  label?: string
  copiedLabel?: string
  ariaLabel?: string
  size?: 'sm' | 'md'
  class?: string
}

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  ariaLabel,
  size = 'sm',
  class: className,
  ...rest
}: CopyButtonProps): unknown {
  return (
    <span class={css.wrap}>
      <button
        {...rest}
        type='button'
        class={cx(css.root, size === 'md' && css.md, className)}
        data-copy-value={value}
        data-copy-label={label}
        data-copied-label={copiedLabel}
        aria-label={ariaLabel ?? label}
        onclick={handleCopyClick}
      >
        <Icon name='copy' size={13} />
        <span data-label=''>{label}</span>
      </button>
      <span
        class={css.srOnly}
        role='status'
        aria-live='polite'
        data-copy-status=''
      />
    </span>
  )
}
