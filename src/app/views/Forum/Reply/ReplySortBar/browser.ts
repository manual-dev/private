export function collapseAll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const container = document.getElementById('fr-replies-container')

  if (!container) {
    return
  }

  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(
      '[data-has-children="true"]'
    )
  )
  const shouldCollapse = btn.dataset.collapsedAll !== 'true'

  for (const node of nodes) {
    node.dataset.collapsed = shouldCollapse ? 'true' : 'false'
  }

  btn.dataset.collapsedAll = String(shouldCollapse)
  btn.textContent = shouldCollapse ? 'Expand all' : 'Collapse all'
}
