import { closeDialog, openDialog } from '#sense/browser'

export function closeModal(): void {
  closeDialog('mk-post-modal')
}

export function selectFormMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.fMode ?? 'sale'
  const buttons =
    document.querySelectorAll<HTMLButtonElement>('[data-f-mode]')

  for (const entry of buttons) {
    entry.dataset.active =
      entry.dataset.fMode === mode ? 'true' : 'false'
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
    openDialog('mk-post-modal')
  }

  document.addEventListener('marketplace:open-sell', onOpen)

  return () => {
    document.removeEventListener('marketplace:open-sell', onOpen)
  }
}
