export function closeModal(): void {
  const modal = document.getElementById('mk-offer-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function setupOfferDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<{ kind?: string; listingId?: string }>).detail
    const kind = detail?.kind || 'offer'
    const listingId = detail?.listingId || ''
    const idInput = document.getElementById('mk-offer-listing-id')
    const kindInput = document.getElementById('mk-offer-kind')
    const titleEl = document.getElementById('mk-offer-title')
    const amtWrap = document.getElementById('mk-offer-amt-wrap')
    const modal = document.getElementById('mk-offer-modal')

    if (idInput instanceof HTMLInputElement) {
      idInput.value = listingId
    }
    if (kindInput instanceof HTMLInputElement) {
      kindInput.value = kind
    }
    if (titleEl) {
      titleEl.textContent =
        kind === 'iso-reply'
          ? 'Reply to wanted post'
          : kind === 'trade'
            ? 'Propose a trade'
            : kind === 'message'
              ? 'Message member'
              : 'Make an offer'
    }
    if (amtWrap) {
      amtWrap.hidden = kind === 'message' || kind === 'trade'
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

  document.addEventListener('marketplace:open-offer', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('marketplace:open-offer', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
