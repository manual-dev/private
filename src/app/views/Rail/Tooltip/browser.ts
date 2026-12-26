export function hideTooltip(): void {
  const tooltip = document.getElementById('rail-tooltip')

  if (tooltip) {
    tooltip.hidden = true
  }
}

export function showTooltip(event: Event): void {
  const target = event.currentTarget as HTMLElement
  const tooltip = document.getElementById('rail-tooltip')
  const tooltipText = document.getElementById('rail-tooltip-text')
  const tooltipKey = document.getElementById('rail-tooltip-key')

  if (
    !tooltip ||
    !tooltipText ||
    !tooltipKey ||
    window.innerWidth <= 560
  ) {
    return
  }

  const label = target.dataset.railLabel

  if (!label) {
    return
  }

  const rect = target.getBoundingClientRect()
  const key = target.dataset.railKey || ''

  tooltipText.textContent = label
  tooltipKey.textContent = key
  tooltipKey.hidden = !key
  tooltip.style.left = `${rect.right + 10}px`
  tooltip.style.top = `${rect.top + rect.height / 2}px`
  tooltip.hidden = false
}
