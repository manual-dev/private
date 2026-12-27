export interface ShellThemeMeta {
  id: string
  mode: 'dark' | 'light'
  bg: string
}

const PRESET_KEY = 'tempo_shell_preset_v1'
const GLOW_KEY = 'tempo_shell_glow_v1'

export const SHELL_THEMES: ShellThemeMeta[] = [
  { id: 'espresso', mode: 'dark', bg: '#0e0b09' },
  { id: 'oled', mode: 'dark', bg: '#000000' },
  { id: 'indigo', mode: 'dark', bg: '#060912' },
  { id: 'noir', mode: 'dark', bg: '#0a0a0c' },
  { id: 'pine', mode: 'dark', bg: '#09110e' },
  { id: 'playfield', mode: 'dark', bg: '#070a14' },
  { id: 'white', mode: 'light', bg: '#f2f2f4' },
  { id: 'broadsheet', mode: 'light', bg: '#eae6dc' },
  { id: 'ft-salmon', mode: 'light', bg: '#ebd3c2' },
  { id: 'lilac', mode: 'light', bg: '#e7e4f1' }
]

export function applyShellTheme(presetId: string): ShellThemeMeta {
  const meta =
    SHELL_THEMES.find((t) => t.id === presetId) || SHELL_THEMES[0]
  const shell = document.getElementById('shell')
  if (shell) {
    shell.dataset.preset = meta.id
    shell.dataset.theme = meta.mode
  }
  document.documentElement.style.backgroundColor = meta.bg
  document.body.style.backgroundColor = meta.bg
  try {
    localStorage.setItem(PRESET_KEY, meta.id)
  } catch {}
  document.dispatchEvent(
    new CustomEvent('shell:themechange', { detail: meta })
  )
  return meta
}

export function applyShellGlow(enabled: boolean): void {
  const shell = document.getElementById('shell')
  if (shell) shell.dataset.glow = String(enabled)
  try {
    localStorage.setItem(GLOW_KEY, String(enabled))
  } catch {}
}

export function showShellToast(
  message: string,
  durationMs = 1700
): void {
  const el = document.getElementById('shell-toast')
  if (!el || !message) return
  el.textContent = message
  el.dataset.open = 'true'
  const prev = Number(el.dataset.toastTimer || 0)
  if (prev) window.clearTimeout(prev)
  const id = window.setTimeout(() => {
    delete el.dataset.open
    delete el.dataset.toastTimer
  }, durationMs)
  el.dataset.toastTimer = String(id)
}

export function setupShell(event: Event): () => void {
  const shell = event.target as HTMLElement
  const controller = new AbortController()
  const { signal } = controller
  let toastTimer = 0

  try {
    const savedPreset = localStorage.getItem(PRESET_KEY)
    if (savedPreset) applyShellTheme(savedPreset)
    const savedGlow = localStorage.getItem(GLOW_KEY)
    if (savedGlow !== null) applyShellGlow(savedGlow === 'true')
  } catch {}

  document.addEventListener(
    'shell:set-theme',
    (e) => {
      const detail = (e as CustomEvent<{ preset?: string }>).detail
      if (detail?.preset) applyShellTheme(detail.preset)
    },
    { signal }
  )

  document.addEventListener(
    'shell:set-glow',
    (e) => {
      const detail = (e as CustomEvent<{ enabled?: boolean }>).detail
      if (typeof detail?.enabled === 'boolean')
        applyShellGlow(detail.enabled)
    },
    { signal }
  )

  document.addEventListener(
    'shell:toast',
    (e) => {
      const detail = (
        e as CustomEvent<{ message?: string; durationMs?: number }>
      ).detail
      if (!detail?.message) return
      const el =
        shell.querySelector<HTMLElement>('#shell-toast') ||
        document.getElementById('shell-toast')
      if (!el) return
      el.textContent = detail.message
      el.dataset.open = 'true'
      window.clearTimeout(toastTimer)
      const prev = Number(el.dataset.toastTimer || 0)
      if (prev) window.clearTimeout(prev)
      toastTimer = window.setTimeout(() => {
        delete el.dataset.open
        delete el.dataset.toastTimer
      }, detail.durationMs ?? 1700)
      el.dataset.toastTimer = String(toastTimer)
    },
    { signal }
  )

  return () => {
    controller.abort()
    window.clearTimeout(toastTimer)
  }
}
