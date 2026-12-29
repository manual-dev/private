import { showShellToast } from '../../Shell/browser.ts'

export function closeModal(): void {
  const modal = document.getElementById('ev-pass-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissModal(ev: Event): void {
  if (ev.target === ev.currentTarget && ev.currentTarget instanceof HTMLElement) {
    ev.currentTarget.hidden = true
  }
}

export function copyPassCode(): void {
  const code = document.getElementById('ev-pass-code')?.textContent?.trim() ?? ''
  if (!code) {
    return
  }

  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  showShellToast('Pass code copied')
}

export function downloadPass(): void {
  const svg = document.querySelector<SVGSVGElement>('#ev-qr-shell svg')
  if (!svg) {
    return
  }

  const serialized = new XMLSerializer().serializeToString(svg)
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const code = document.getElementById('ev-pass-code')?.textContent?.trim() || 'tempo-pass'
  link.href = url
  link.download = `${code.toLowerCase().replaceAll(/[^a-z0-9-]+/g, '-')}.svg`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function setupQrPassDialog(): () => void {
  const onOpen = () => {
    const modal = document.getElementById('ev-pass-modal')
    if (modal) {
      modal.hidden = false
    }
  }

  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeModal()
    }
  }

  document.addEventListener('events:open-pass', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('events:open-pass', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}
