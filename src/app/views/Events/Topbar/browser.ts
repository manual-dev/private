export function toggleSidebar(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-sidebar'))
}

export function openAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}

export function showHostModal(): void {
  document.dispatchEvent(new CustomEvent('events:open-host-modal'))
}

export function selectView(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const view = btn?.dataset.view
  if (!view) return
  document.dispatchEvent(
    new CustomEvent('events:select-view', { detail: { view } })
  )
}

export function prevPeriod(): void {
  document.dispatchEvent(new CustomEvent('events:prev-period'))
}

export function nextPeriod(): void {
  document.dispatchEvent(new CustomEvent('events:next-period'))
}

export function jumpToToday(): void {
  document.dispatchEvent(new CustomEvent('events:jump-today'))
}

export function toggleZen(): void {
  const win = document.getElementById('window')
  if (win) {
    win.dataset.asideCollapsed =
      win.dataset.asideCollapsed === 'true' ? 'false' : 'true'
  }
}

export function changeTimezone(ev: Event): void {
  const target = ev.currentTarget as HTMLSelectElement | null
  if (!target) return
  document.dispatchEvent(
    new CustomEvent('events:change-timezone', {
      detail: { tz: target.value }
    })
  )
}
