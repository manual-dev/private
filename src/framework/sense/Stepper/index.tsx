import { cx } from '../_internal/cx.ts'
import { Icon } from '../../ui/index.ts'
import * as css from './style.css'

import type { JsxProps } from '../../jsx.ts'

export interface StepItem {
  label: string
  status: 'done' | 'current' | 'upcoming'
}

export interface StepperProps extends JsxProps {
  steps: readonly StepItem[]
  ariaLabel?: string
  class?: string
}

export function Stepper({
  steps,
  ariaLabel = 'Progress steps',
  class: className,
  ...rest
}: StepperProps): unknown {
  return (
    <ol
      {...rest}
      aria-label={ariaLabel}
      class={cx(css.root, className)}
    >
      {steps.map((step, idx) => (
        <li
          key={`${step.label}-${idx}`}
          aria-current={
            step.status === 'current' ? 'step' : undefined
          }
          class={cx(
            css.step,
            step.status === 'done' && css.done,
            step.status === 'current' && css.current
          )}
        >
          <span
            class={css.num}
            aria-hidden='true'
          >
            {step.status === 'done' ? (
              <Icon
                name='check'
                size={11}
              />
            ) : (
              idx + 1
            )}
          </span>
          <span class={css.label}>{step.label}</span>
        </li>
      ))}
    </ol>
  )
}
