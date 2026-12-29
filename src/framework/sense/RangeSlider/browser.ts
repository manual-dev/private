export function syncRangeSlider(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const min = Number(input.min || '0')
  const max = Number(input.max || '100')
  const value = Number(input.value || '0')
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0
  const unit = input.dataset.unit ?? ''
  const text = `${value}${unit}`

  input.style.setProperty('--pct', `${pct}%`)
  input.setAttribute('aria-valuetext', text)

  const wrap = input.closest('[data-range-wrap]')
  const output = wrap?.querySelector('output')

  if (output) {
    output.textContent = text
  }
}
