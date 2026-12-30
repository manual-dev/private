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
    const width = roundScreen(window.innerWidth * dpr)
    const height = roundScreen(window.innerHeight * dpr)

    writeCookie(`${width}x${height}`)
  } else if (preset) {
    writeCookie(preset)
  } else {
    writeCookie(null)
  }

  reloadPage()
}
