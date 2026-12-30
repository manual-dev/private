import * as css from './style.css'

export function Badge({
  value
}: {
  value?: number | 'live' | boolean
}) {
  if (!value) {
    return null
  }

  if (value === 'live') {
    return (
      <span
        class={css.pip}
        data-live='true'
        aria-label='Live'
      />
    )
  }

  if (typeof value === 'number' && value > 0) {
    return (
      <span class={css.badge}>
        {value > 99 ? '99+' : String(value)}
      </span>
    )
  }

  return (
    <span
      class={css.pip}
      aria-hidden='true'
    />
  )
}
