export function closeModal(): void {
  const modal = document.getElementById('mk-post-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function selectFormMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.fMode ?? 'sale'
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-f-mode]')

  for (const entry of buttons) {
    entry.dataset.active = entry.dataset.fMode === mode ? 'true' : 'false'
  }

  const modeInput = document.getElementById('mk-f-mode-input')
  if (modeInput instanceof HTMLInputElement) {
    modeInput.value = mode
  }

  const tradeWrap = document.getElementById('mk-f-trade-wrap')
  const priceWrap = document.getElementById('mk-f-price-wrap')

  if (tradeWrap) {
    tradeWrap.hidden = mode !== 'trade'
  }

  if (priceWrap) {
    priceWrap.hidden = mode === 'free' || mode === 'trade'
  }
}

export function setupSellListingDialog(): () => void {
  const onOpen = () => {
    const modal = document.getElementById('mk-post-modal')
    if (modal) {
      modal.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('marketplace:open-sell', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('marketplace:open-sell', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
