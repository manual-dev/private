const SCREEN_COOKIE_NAME = '_dforum_screen'

function roundScreen(value: number): number {
  return Math.min(2000, Math.max(100, Math.round(value / 100) * 100))
}

function reloadPage(): void {
  const nav = (
    window as Window & {
      navigation?: { reload: () => void }
    }
  ).navigation

  if (nav) {
    nav.reload()

    return
  }

  location.reload()
}

function writeCookie(value: string | null): void {
  const secure = location.protocol === 'https:' ? '; Secure' : ''

  if (!value) {
    document.cookie = `${SCREEN_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secure}`

    return
  }

  document.cookie = `${SCREEN_COOKIE_NAME}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
}

export function setScreenPreset(event: Event): void {
  const button = event.currentTarget as HTMLButtonElement
  const preset = button.dataset.screen ?? ''

  if (preset === 'real') {
    const dpr = window.devicePixelRatio || 1
    const width = roundScreen(window.screen.width * dpr)
    const height = roundScreen(window.screen.height * dpr)

    writeCookie(`${width}x${height}`)
  } else if (preset) {
    writeCookie(preset)
  } else {
    writeCookie(null)
  }

  reloadPage()
}

export function measureImage(event: Event): void {
  const img = event.target

  if (!(img instanceof HTMLImageElement)) {
    return
  }

  const card = img.closest('article')
  const readout = card?.querySelector('[data-image-stats]')

  if (!readout) {
    return
  }

  const entries = performance.getEntriesByName(
    img.currentSrc
  ) as PerformanceResourceTiming[]
  const entry = entries[entries.length - 1]
  const bytes = entry?.encodedBodySize || entry?.transferSize || 0
  const sizeLabel =
    bytes > 0
      ? bytes >= 1024 * 1024
        ? ` · ${(bytes / (1024 * 1024)).toFixed(2)} MB`
        : ` · ${(bytes / 1024).toFixed(1)} KB`
      : ''

  readout.textContent = `Loaded: ${img.naturalWidth}×${img.naturalHeight} px${sizeLabel}`
}
