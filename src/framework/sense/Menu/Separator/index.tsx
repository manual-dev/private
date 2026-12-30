import * as css from './style.css'

export function MenuSeparator(): unknown {
  return (
    <hr
      role='separator'
      class={css.separator}
    />
  )
}
