import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('mk-offer-modal')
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

    openDialog('mk-offer-modal')
  }

  document.addEventListener('marketplace:open-offer', onOpen)

  return () => {
    document.removeEventListener('marketplace:open-offer', onOpen)
  }
}
