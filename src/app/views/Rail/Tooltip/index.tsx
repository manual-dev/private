import * as css from '../style.css'

export function Tooltip() {
  return (
    <div
      class={css.tooltip}
      id='rail-tooltip'
      role='tooltip'
      hidden
    >
      <span id='rail-tooltip-text' />
      <kbd
        id='rail-tooltip-key'
        hidden
      />
    </div>
  )
}
