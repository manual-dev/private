import { cx } from '../_internal/cx.ts'
import { joinIds } from '../_internal/id.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export type FieldState = 'idle' | 'saving' | 'saved' | 'error'

export interface FieldProps extends JsxProps {
  label?: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  state?: FieldState
  stateLabel?: string
  layout?: 'stack' | 'row'
  class?: string
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  state = 'idle',
  stateLabel,
  layout = 'stack',
  class: className,
  children,
  ...rest
}: FieldProps): unknown {
  const hintId = htmlFor && hint ? `${htmlFor}-hint` : undefined
  const errorId = htmlFor && error ? `${htmlFor}-error` : undefined
  const describedBy = joinIds(hintId, errorId)
  const statusText =
    stateLabel ??
    (state === 'saving'
      ? 'Saving…'
      : state === 'saved'
        ? 'Saved'
        : state === 'error'
          ? 'Error'
          : undefined)

  return (
    <div
      {...rest}
      data-described-by={describedBy}
      class={cx(
        css.root,
        layout === 'row' && css.row,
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
                <span class={css.req} aria-hidden='true'>
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {statusText ? (
            <span
              class={cx(
                css.state,
                state === 'saving' && css.saving,
                state === 'saved' && css.saved,
                state === 'error' && css.stateErr
              )}
              role={state === 'error' ? 'alert' : 'status'}
              aria-live='polite'
            >
              <span class={css.dot} aria-hidden='true' />
              {statusText}
            </span>
          ) : null}
        </div>
      ) : null}
      <div class={css.control}>
        {children}
        {hint ? (
          <p id={hintId} class={css.hint}>
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} class={css.error} role='alert'>
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}
