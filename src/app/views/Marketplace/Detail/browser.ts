import { showShellToast } from '../../Shell/browser.ts'

export function openOfferModal(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const spec = btn?.dataset.openOffer ?? ''
  const [kind = 'offer', listingId = ''] = spec.split(':')
  document.dispatchEvent(
    new CustomEvent('marketplace:open-offer', {
      detail: { kind, listingId }
    })
  )
}

export function handleDetailClick(event: Event): void {
  const target = event.target

  if (!(target instanceof Element)) {
    return
  }

  const thumb = target.closest<HTMLButtonElement>('[data-img-src]')

  if (thumb) {
    const hero = document.getElementById('mk-detail-hero-img')

    if (hero instanceof HTMLImageElement && thumb.dataset.imgSrc) {
      hero.src = thumb.dataset.imgSrc
    }

    const wrap = thumb.closest('[data-detail-id]') ?? document
    const thumbs =
      wrap.querySelectorAll<HTMLButtonElement>('[data-img-src]')

    for (const entry of thumbs) {
      entry.dataset.active = entry === thumb ? 'true' : 'false'
    }

    const counter = document.getElementById('mk-detail-counter')
    const idx = Number.parseInt(thumb.dataset.imgIdx ?? '0', 10)

    if (counter && thumbs.length > 1) {
      counter.textContent = `${idx + 1} / ${thumbs.length}`
    }

    return
  }

  const copyBtn = target.closest<HTMLButtonElement>(
    '#mk-copy-link-btn'
  )

  if (copyBtn) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(window.location.href)
        .catch(() => {})
    }

    showShellToast('Listing link copied')
  }
}
