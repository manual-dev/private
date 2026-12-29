export function closeModal(): void {
  const modal = document.getElementById('ev-lightbox')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupLightboxDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ src?: string; cap?: string }>).detail
    const modal = document.getElementById('ev-lightbox')
    const img = document.getElementById('ev-lb-img')
    const cap = document.getElementById('ev-lb-cap')

    if (img instanceof HTMLImageElement) {
      img.src = detail?.src ?? ''
      img.alt = detail?.cap ?? ''
    }

    if (cap) {
      cap.textContent = detail?.cap ?? ''
    }

    if (modal) {
      modal.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('events:open-lightbox', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('events:open-lightbox', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
