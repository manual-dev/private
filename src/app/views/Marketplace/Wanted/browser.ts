export function openOfferModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const spec = btn?.dataset.openOffer ?? ''
  const [kind = 'iso-reply', listingId = ''] = spec.split(':')
  document.dispatchEvent(
    new CustomEvent('marketplace:open-offer', {
      detail: { kind, listingId }
    })
  )
}
