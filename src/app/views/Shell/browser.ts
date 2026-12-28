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
