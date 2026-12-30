import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface FileDropProps extends JsxProps {
  id?: string
  name?: string
  accept?: string
  multiple?: boolean
  label?: string
  hint?: string
  disabled?: boolean
  class?: string
}

export function FileDrop({
  id,
  name = 'file',
  accept,
  multiple = false,
  label = 'Choose a file or drop it here',
  hint,
  disabled = false,
  class: className,
  ...rest
}: FileDropProps): unknown {
  return (
    <label class={cx(css.root, disabled && css.disabled, className)}>
      <input
        {...rest}
        id={id}
        name={name}
        type='file'
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        class={css.input}
      />
      <span
        class={css.icon}
        aria-hidden='true'
      >
        <Icon
          name='upload-simple'
          size={20}
        />
      </span>
      <span class={css.label}>{label}</span>
      {hint ? <span class={css.hint}>{hint}</span> : null}
    </label>
  )
}
