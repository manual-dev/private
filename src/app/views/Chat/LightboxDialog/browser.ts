export function closeLightbox(): void {
  const box = document.getElementById('ch-lightbox')
  if (box) {
    box.hidden = true
  }
}

export function setupLightboxDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ src?: string; caption?: string }>)
      .detail
    const box = document.getElementById('ch-lightbox')
    const img = document.getElementById('ch-lb-img')
    const cap = document.getElementById('ch-lb-cap')
    if (!box || !(img instanceof HTMLImageElement) || !detail?.src) {
      return
    }
    img.src = detail.src
    img.hidden = false
    if (cap) {
      cap.textContent = detail.caption ?? ''
    }
    box.hidden = false
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeLightbox()
    }
  }
  document.addEventListener('chat:open-lightbox', onOpen)
  document.addEventListener('keydown', onKeydown)
  return () => {
    document.removeEventListener('chat:open-lightbox', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
