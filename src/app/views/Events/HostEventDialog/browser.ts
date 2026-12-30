import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('ev-event-modal')
}

export function selectNewEventFormat(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  if (!btn) {
    return
  }

  const format = btn.dataset.neFormat ?? 'virtual'
  const options = document.querySelectorAll<HTMLButtonElement>(
    '[data-ne-format]'
  )

  for (const entry of options) {
    entry.dataset.active =
      entry.dataset.neFormat === format ? 'true' : 'false'
  }

  const formatInput = document.getElementById('ev-ne-format-input')
  if (formatInput instanceof HTMLInputElement) {
    formatInput.value = format
  }

  const virtualFields = document.getElementById(
    'ev-ne-virtual-fields'
  )
  const physicalFields = document.getElementById(
    'ev-ne-physical-fields'
  )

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
    if (detail?.dateKey) {
      const dateInput = document.getElementById('ev-ne-date')
      if (dateInput instanceof HTMLInputElement) {
        dateInput.value = detail.dateKey
      }
    }
    openDialog('ev-event-modal')
  }

  document.addEventListener('events:open-host', onOpen)

  return () => {
    document.removeEventListener('events:open-host', onOpen)
  }
}
