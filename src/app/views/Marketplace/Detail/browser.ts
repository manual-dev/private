function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function togglePressedButton(button: HTMLButtonElement): boolean {
  const next = button.dataset.active !== 'true'
  button.dataset.active = String(next)
  return next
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
    const thumbs = wrap.querySelectorAll<HTMLButtonElement>('[data-img-src]')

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

  const saveBtn = target.closest<HTMLButtonElement>('[data-toggle-save]')

  if (saveBtn) {
    const saved = togglePressedButton(saveBtn)
    const label = saveBtn.querySelector('span')

    if (label) {
      label.textContent = saved ? 'Saved' : 'Save'
    }

    showToast(saved ? 'Saved listing' : 'Removed from saved')
    return
  }

  const compareBtn = target.closest<HTMLButtonElement>('[data-toggle-compare]')

  if (compareBtn) {
    const active = togglePressedButton(compareBtn)
    showToast(active ? 'Added to compare' : 'Removed from compare')
    return
  }

  const bagBtn = target.closest<HTMLButtonElement>('[data-toggle-bag]')

  if (bagBtn) {
    const inBag = togglePressedButton(bagBtn)
    const label = bagBtn.querySelector('span')

    if (label) {
      label.textContent = inBag ? 'In bag' : 'Add to bag'
    }

    document.dispatchEvent(
      new CustomEvent('marketplace:add-bag', {
        detail: { listingId: bagBtn.dataset.toggleBag ?? '', active: inBag }
      })
    )
    showToast(inBag ? 'Added to bag' : 'Removed from bag')
    return
  }

  const offerBtn = target.closest<HTMLButtonElement>('[data-open-offer]')

  if (offerBtn?.dataset.openOffer) {
    const [kind, listingId] = offerBtn.dataset.openOffer.split(':')
    document.dispatchEvent(
      new CustomEvent('marketplace:open-offer', {
        detail: { kind, listingId }
      })
    )
    return
  }

  const copyBtn = target.closest<HTMLButtonElement>('#mk-copy-link-btn')

  if (copyBtn) {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(window.location.href).catch(() => {})
    }

    showToast('Listing link copied')
    return
  }

  const sellerBtn = target.closest<HTMLButtonElement>('[data-seller-id]')

  if (sellerBtn?.dataset.sellerId) {
    document.dispatchEvent(
      new CustomEvent('marketplace:open-seller', {
        detail: { sellerId: sellerBtn.dataset.sellerId }
      })
    )
  }
}

export function handleDetailSubmit(event: Event): void {
  const target = event.target

  if (!(target instanceof HTMLFormElement) || target.id !== 'mk-qa-form') {
    return
  }

  event.preventDefault()
  const input = document.getElementById('mk-qa-input')
  const text = input instanceof HTMLInputElement ? input.value.trim() : ''

  if (!text) {
    return
  }

  const body = document.getElementById('mk-qa-body')

  if (body) {
    let list = body.querySelector<HTMLElement>('[data-qa-list]')

    if (!list) {
      body.textContent = ''
      list = document.createElement('div')
      list.dataset.qaList = 'true'
      body.appendChild(list)
    }

    const item = document.createElement('div')
    const p = document.createElement('p')
    p.textContent = text
    const small = document.createElement('small')
    small.textContent = 'You · Just now'
    item.append(p, small)
    list.appendChild(item)
  }

  const heading = document.getElementById('mk-qa-heading')

  if (heading?.textContent) {
    const match = /\((\d+)\)/.exec(heading.textContent)
    const count = match ? Number.parseInt(match[1] ?? '0', 10) + 1 : 1
    heading.textContent = `Public Q&A (${count})`
  }

  if (input instanceof HTMLInputElement) {
    input.value = ''
  }

  showToast('Public question posted')
}
