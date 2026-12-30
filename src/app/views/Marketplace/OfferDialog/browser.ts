import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('mk-offer-modal')
}

export function setupOfferDialog(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (
      ev as CustomEvent<{ kind?: string; listingId?: string }>
    ).detail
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
      let title = 'Make an offer'
      if (kind === 'iso-reply') {
        title = 'Reply to wanted post'
      } else if (kind === 'trade') {
        title = 'Propose a trade'
      } else if (kind === 'message') {
        title = 'Message member'
      }
      titleEl.textContent = title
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
