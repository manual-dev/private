import {
  activeSocial,
  openComposer as parentOpenComposer,
  positionGlider,
  saveState,
  showToast
} from '../browser.ts'

import type { FeedTab } from '../browser.ts'

export function selectTab(ev: Event): void {
  const rt = activeSocial
  const tabBtn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !tabBtn?.dataset.tab) {
    return
  }
  rt.activeTab = tabBtn.dataset.tab as FeedTab
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('[data-tab]')) {
    const isActive = btn === tabBtn
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
  }
  positionGlider(rt.tabsWrap, rt.glider)
  rt.applyFilters()
}

export function toggleDensity(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  const next = rt.state.density === 'compact' ? 'comfortable' : 'compact'
  rt.state.density = next
  saveState(rt.state)
  rt.root.dataset.density = next
  rt.root
    .querySelector('#soc-density-toggle')
    ?.setAttribute('aria-pressed', next === 'compact' ? 'true' : 'false')
  showToast(next === 'compact' ? 'Compact view' : 'Comfortable view')
}

export function openComposer(ev: Event): void {
  parentOpenComposer(ev)
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}

export function toggleAside(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-aside'))
}
