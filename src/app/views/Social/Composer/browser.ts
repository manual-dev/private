export function openComposer(ev: Event): void {
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.openComposer
  document.dispatchEvent(
    new CustomEvent('social:open-composer', { detail: { mode } })
  )
}

export function handleAcList(ev: Event): void {
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-ac-value]'
  )
  if (btn?.dataset.acValue) {
    document.dispatchEvent(
      new CustomEvent('social:apply-ac-value', {
        detail: { value: btn.dataset.acValue }
      })
    )
  }
}

export function updateInlineComposer(): void {
  document.dispatchEvent(new CustomEvent('social:update-inline-composer'))
}

export function handleInlineKeydown(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('social:inline-keydown', { detail: ev })
  )
}

export function submitInlinePost(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('social:submit-inline-post'))
}
