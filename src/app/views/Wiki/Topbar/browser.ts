export function toggleSidebar(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-sidebar'))
}

export function toggleAside(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-aside'))
}

export function showHome(): void {
  document.dispatchEvent(new CustomEvent('wiki:show-home'))
}

export function selectView(ev: Event): void {
  document.dispatchEvent(new CustomEvent('wiki:select-view', { detail: ev }))
}

export function showNewPageModal(): void {
  document.dispatchEvent(new CustomEvent('wiki:open-new-page-modal'))
}

export function copyPageLink(): void {
  document.dispatchEvent(new CustomEvent('wiki:copy-page-link'))
}

export function togglePin(): void {
  document.dispatchEvent(new CustomEvent('wiki:toggle-pin'))
}

export function toggleFont(): void {
  document.dispatchEvent(new CustomEvent('wiki:toggle-font'))
}

export function exportMarkdown(): void {
  document.dispatchEvent(new CustomEvent('wiki:export-markdown'))
}
