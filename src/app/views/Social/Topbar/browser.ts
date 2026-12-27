export function selectTab(ev: Event): void {
  const tabBtn = ev.currentTarget as HTMLButtonElement | null
  const tab = tabBtn?.dataset.tab
  if (!tabBtn || !tab) return
  document.dispatchEvent(
    new CustomEvent('social:select-tab', { detail: { tab, btn: tabBtn } })
  )
}

export function toggleDensity(): void {
  document.dispatchEvent(new CustomEvent('social:toggle-density'))
}

export function openComposer(ev: Event): void {
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.openComposer
  document.dispatchEvent(
    new CustomEvent('social:open-composer', { detail: { mode } })
  )
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}

export function toggleAside(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-aside'))
}
