function openModal(dateKey?: string): void {
  const modal = document.getElementById('ev-event-modal')
  if (!modal) {
    return
  }

  if (dateKey) {
    const dateInput = document.getElementById('ev-ne-date')
    if (dateInput instanceof HTMLInputElement) {
      dateInput.value = dateKey
    }
  }

  modal.hidden = false
}

export function closeModal(): void {
  const modal = document.getElementById('ev-event-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function selectNewEventFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) {
    return
  }

  const format = btn.dataset.neFormat ?? 'virtual'
  const options = document.querySelectorAll<HTMLButtonElement>('[data-ne-format]')

  for (const entry of options) {
    entry.dataset.active = entry.dataset.neFormat === format ? 'true' : 'false'
  }

  const formatInput = document.getElementById('ev-ne-format-input')
  if (formatInput instanceof HTMLInputElement) {
    formatInput.value = format
  }

  const virtualFields = document.getElementById('ev-ne-virtual-fields')
  const physicalFields = document.getElementById('ev-ne-physical-fields')

  if (virtualFields) {
    virtualFields.hidden = format === 'physical'
  }

  if (physicalFields) {
    physicalFields.hidden = format === 'virtual'
  }
}

export function setupHostEventDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ dateKey?: string }>).detail
    openModal(detail?.dateKey)
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('events:open-host', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('events:open-host', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
