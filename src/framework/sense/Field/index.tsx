import { cx } from '../_internal/cx.ts'
import { joinIds } from '../_internal/id.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface FieldProps extends JsxProps {
  label?: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  saving?: boolean
  saved?: boolean
  failed?: boolean
  stateLabel?: string
  row?: boolean
  class?: string
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  saving = false,
  saved = false,
  failed = false,
  stateLabel,
  row = false,
  class: className,
  children,
  ...rest
}: FieldProps): unknown {
  const hintId = htmlFor && hint ? `${htmlFor}-hint` : undefined
  const errorId = htmlFor && error ? `${htmlFor}-error` : undefined
  const describedBy = joinIds(hintId, errorId)

  let defaultStateLabel: string | undefined
  let stateClass: string | undefined

  if (saving) {
    defaultStateLabel = 'Saving…'
    stateClass = css.saving
  } else if (saved) {
    defaultStateLabel = 'Saved'
    stateClass = css.saved
  } else if (failed) {
    defaultStateLabel = 'Error'
    stateClass = css.stateErr
  }

  const statusText = stateLabel ?? defaultStateLabel

  return (
    <div
      {...rest}
      data-described-by={describedBy}
      class={cx(
        css.root,
        row && css.row,
        error && css.hasError,
        className
      )}
    >
      {label || statusText ? (
        <div class={css.head}>
          {label ? (
            <label
              for={htmlFor}
              class={css.label}
            >
              <span>{label}</span>
              {required ? (
                <span
                  class={css.req}
                  aria-hidden='true'
                >
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {statusText ? (
            <span
              class={cx(css.state, stateClass)}
              role={failed ? 'alert' : 'status'}
              aria-live='polite'
            >
              <span
                class={css.dot}
                aria-hidden='true'
              />
              {statusText}
            </span>
          ) : null}
        </div>
      ) : null}
      <div class={css.control}>
        {children}
        {hint ? (
          <p
            id={hintId}
            class={css.hint}
          >
            {hint}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            class={css.error}
            role='alert'
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}
