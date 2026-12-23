import { THEMES, findTheme, type ThemeDef } from './themes.ts'

const PRESET_KEY = 'tempo_theme_v1'
const GLOW_KEY = 'tempo_glow_v1'
const FAVS_KEY = 'tempo_theme_favs_v1'

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function mix(a: string, b: string, weightA: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const t = Math.max(0, Math.min(1, weightA))
  const c = (x: number, y: number) => Math.round(x * t + y * (1 - t))
  return `rgb(${c(r1, r2)}, ${c(g1, g2)}, ${c(b1, b2)})`
}

function lum(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928
      ? s / 12.92
      : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(c1: string, c2: string): number {
  const l1 = lum(c1)
  const l2 = lum(c2)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

function buildVars(t: ThemeDef): Record<string, string> {
  const dark = t.mode === 'dark'
  const btnFg = lum(t.accent) > 0.36 ? '#12100c' : '#ffffff'
  const paneTint = t.flat
    ? dark
      ? '#050506'
      : '#fafafa'
    : mix(t.panel, t.bg, 0.56)
  const surfaceFoot = dark
    ? mix(t.surface, '#ffffff', 0.92)
    : mix(t.surface, '#000000', 0.94)
  const chip = dark
    ? mix(t.surface, '#ffffff', 0.85)
    : mix(t.surface, '#000000', 0.9)
  const lineBase = dark ? '#ffffff' : t.ink
  const thumb = dark
    ? mix(t.surface, t.ink, 0.78)
    : mix(t.bg, t.ink, 0.76)
  const thumbHover = t.flat
    ? dark
      ? '#71717a'
      : '#71717a'
    : mix(t.accent, thumb, 0.72)
  const glow2 = t.glow || t.accent
  const ambient = t.flat
    ? 'none'
    : dark
      ? `radial-gradient(52% 48% at 14% 0%, ${rgba(t.accent, 0.13)}, transparent 68%), radial-gradient(46% 44% at 88% 96%, ${rgba(glow2, 0.12)}, transparent 68%)`
      : `radial-gradient(52% 48% at 14% 0%, ${rgba(t.accent, 0.09)}, transparent 68%), radial-gradient(46% 44% at 88% 96%, ${rgba(glow2, 0.14)}, transparent 68%)`

  return {
    '--bg': t.bg,
    '--panel-bg': t.panel,
    '--panel-solid': t.panel,
    '--pane-tint': paneTint,
    '--surface': t.surface,
    '--surface-foot': surfaceFoot,
    '--row-hover': rgba(dark ? t.accent : t.ink, dark ? 0.05 : 0.032),
    '--chip': chip,
    '--input-well': dark
      ? t.flat
        ? '#0e0e11'
        : 'rgba(0, 0, 0, 0.32)'
      : t.flat
        ? '#f2f2f4'
        : rgba(t.ink, 0.048),
    '--line': rgba(lineBase, dark ? (t.flat ? 0.12 : 0.1) : 0.11),
    '--line-soft': rgba(lineBase, dark ? 0.06 : 0.06),
    '--line-strong': t.flat
      ? rgba(lineBase, 0.22)
      : rgba(dark ? t.accent : t.ink, dark ? 0.28 : 0.22),
    '--rim': t.flat
      ? 'none'
      : dark
        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.075)'
        : 'inset 0 1px 0 rgba(255, 255, 255, 0.92)',
    '--shadow-panel': t.flat
      ? 'none'
      : dark
        ? '0 2px 8px rgba(0, 0, 0, 0.36), 0 22px 48px -22px rgba(0, 0, 0, 0.72)'
        : '0 1px 3px rgba(15, 15, 20, 0.04), 0 12px 28px -18px rgba(15, 15, 20, 0.12)',
    '--ink': t.ink,
    '--ink-2': mix(t.ink, t.panel, 0.74),
    '--ink-3': mix(t.ink, t.panel, 0.56),
    '--accent': t.accent,
    '--accent-soft': rgba(t.accent, dark ? 0.15 : 0.11),
    '--accent-ring': rgba(t.accent, dark ? 0.42 : 0.36),
    '--btn-bg': t.flat
      ? t.accent
      : dark
        ? `linear-gradient(180deg, ${mix(t.accent, '#ffffff', 0.8)} 0%, ${t.accent} 100%)`
        : t.accent,
    '--btn-fg': btnFg,
    '--btn-rim': t.flat
      ? 'none'
      : 'inset 0 1px 0 rgba(255, 255, 255, 0.28)',
    '--done': dark ? '#5ec98c' : '#0f7054',
    '--done-soft': dark
      ? 'rgba(94, 201, 140, 0.14)'
      : 'rgba(15, 112, 84, 0.11)',
    '--warn': dark ? '#f0a84c' : '#b45309',
    '--warn-soft': dark
      ? 'rgba(240, 168, 76, 0.14)'
      : 'rgba(180, 83, 9, 0.11)',
    '--del': dark ? '#f06c76' : '#be123c',
    '--del-soft': dark
      ? 'rgba(240, 108, 118, 0.14)'
      : 'rgba(190, 18, 60, 0.11)',
    '--live': dark ? '#ff5c5c' : '#c92626',
    '--code-bg': dark
      ? mix(t.bg, '#000000', 0.85)
      : mix(t.panel, '#000000', 0.94),
    '--code-bar': dark ? paneTint : surfaceFoot,
    '--code-ink': t.ink,
    '--code-muted': mix(t.ink, t.panel, 0.54),
    '--scroll-thumb': thumb,
    '--scroll-thumb-hover': thumbHover,
    '--ambient': ambient
  }
}

function getTargets(): HTMLElement[] {
  const nodes = new Set<HTMLElement>([document.documentElement])
  document
    .querySelectorAll<HTMLElement>('#shell, .shell, .app-shell')
    .forEach((el) => nodes.add(el))
  return [...nodes]
}

export function applyTheme(presetId: string): ThemeDef {
  const theme = findTheme(presetId)
  const vars = buildVars(theme)
  const targets = getTargets()

  targets.forEach((el) => {
    el.dataset.preset = theme.id
    el.dataset.theme = theme.mode
    el.style.colorScheme = theme.mode
    for (const [k, v] of Object.entries(vars))
      el.style.setProperty(k, v)
  })

  document.body.style.backgroundColor = theme.bg
  try {
    localStorage.setItem(PRESET_KEY, theme.id)
  } catch {}

  document
    .querySelectorAll<HTMLButtonElement>('[data-tp-pick]')
    .forEach((btn) => {
      const active = btn.dataset.tpPick === theme.id
      if (active) btn.dataset.active = 'true'
      else delete btn.dataset.active
      btn.setAttribute('aria-pressed', String(active))
    })

  const contrastEl = document.getElementById('tp-contrast')
  if (contrastEl) {
    const ratio = contrastRatio(theme.ink, theme.panel)
    const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'AA-Lg'
    contrastEl.textContent = `${grade} · ${ratio.toFixed(1)}:1`
  }

  return theme
}

function applyGlow(on: boolean): void {
  getTargets().forEach((el) => {
    el.dataset.glow = String(on)
  })
  const cb = document.getElementById(
    'tp-glow-toggle'
  ) as HTMLInputElement | null
  if (cb) cb.checked = on
  try {
    localStorage.setItem(GLOW_KEY, String(on))
  } catch {}
}

function loadSavedPreset(): string {
  try {
    return localStorage.getItem(PRESET_KEY) || 'espresso'
  } catch {
    return 'espresso'
  }
}

function loadSavedGlow(): boolean {
  try {
    const v = localStorage.getItem(GLOW_KEY)
    return v === null ? true : v === 'true'
  } catch {
    return true
  }
}

export function initThemePicker(): void {
  applyTheme(loadSavedPreset())
  applyGlow(loadSavedGlow())

  const g = window as unknown as { __tpNavBound?: boolean }
  if (!g.__tpNavBound) {
    g.__tpNavBound = true
    const sync = () => {
      applyTheme(loadSavedPreset())
      applyGlow(loadSavedGlow())
    }
    const nav = (window as unknown as { navigation?: EventTarget })
      .navigation
    nav?.addEventListener('navigatesuccess', sync)
    window.addEventListener('popstate', sync)
  }

  const root = document.getElementById('tp-root')
  const trigger = document.getElementById('tp-trigger')
  const panel = document.getElementById('tp-panel')
  if (!root || !trigger || !panel || root.dataset.tpWired === 'true')
    return
  root.dataset.tpWired = 'true'

  const search = document.getElementById(
    'tp-search'
  ) as HTMLInputElement | null
  const shuffleBtn = document.getElementById('tp-shuffle')
  const glowToggle = document.getElementById(
    'tp-glow-toggle'
  ) as HTMLInputElement | null
  const favGroup = document.getElementById('tp-fav-group')
  const favGrid = document.getElementById('tp-fav-grid')
  const darkSec = panel.querySelector<HTMLElement>(
    '[data-tp-section="dark"]'
  )
  const lightSec = panel.querySelector<HTMLElement>(
    '[data-tp-section="light"]'
  )
  const emptyEl = document.getElementById('tp-empty')

  let modeFilter: 'all' | 'dark' | 'light' = 'all'
  let favs = new Set<string>([
    'espresso',
    'oled',
    'white',
    'broadsheet'
  ])
  try {
    const stored = JSON.parse(
      localStorage.getItem(FAVS_KEY) || 'null'
    )
    if (Array.isArray(stored)) favs = new Set(stored)
  } catch {}

  const saveFavs = () => {
    try {
      localStorage.setItem(FAVS_KEY, JSON.stringify([...favs]))
    } catch {}
  }

  const position = () => {
    if (window.innerWidth <= 560) {
      panel.style.left = ''
      panel.style.right = ''
      panel.style.top = ''
      panel.style.bottom = ''
      return
    }
    const r = trigger.getBoundingClientRect()
    if (trigger.closest('.rail') || r.left < 120) {
      panel.style.left = `${r.right + 12}px`
      panel.style.bottom = `${Math.max(12, window.innerHeight - r.bottom)}px`
      panel.style.top = 'auto'
      panel.style.right = 'auto'
      return
    }
    const left = Math.max(
      12,
      Math.min(window.innerWidth - 368, r.right - 356)
    )
    panel.style.left = `${left}px`
    panel.style.right = 'auto'
    if (r.bottom + 380 > window.innerHeight && r.top > 380) {
      panel.style.bottom = `${window.innerHeight - r.top + 8}px`
      panel.style.top = 'auto'
    } else {
      panel.style.top = `${r.bottom + 8}px`
      panel.style.bottom = 'auto'
    }
  }

  const syncPins = () => {
    panel
      .querySelectorAll<HTMLButtonElement>('[data-tp-pin]')
      .forEach((btn) => {
        btn.setAttribute(
          'aria-pressed',
          String(favs.has(btn.dataset.tpPin || ''))
        )
      })
  }

  const renderFavs = () => {
    if (!favGroup || !favGrid) return
    const q = (search?.value || '').trim().toLowerCase()
    const current = loadSavedPreset()
    const list = THEMES.filter((t) => {
      if (!favs.has(t.id)) return false
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false
      return (
        !q ||
        `${t.label} ${t.id} ${t.origin} ${t.mode}`
          .toLowerCase()
          .includes(q)
      )
    })
    favGroup.hidden = list.length === 0
    favGrid.innerHTML = ''
    list.forEach((t) => {
      const row = document.createElement('div')
      row.className = 'tp-item'
      const pick = document.createElement('button')
      pick.type = 'button'
      pick.className = 'tp-swatch'
      pick.dataset.tpPick = t.id
      pick.setAttribute('aria-pressed', String(t.id === current))
      if (t.id === current) pick.dataset.active = 'true'
      const dot = document.createElement('span')
      dot.className = 'tp-dot'
      dot.style.background = `linear-gradient(135deg, ${t.panel} 52%, ${t.accent} 52%)`
      dot.setAttribute('aria-hidden', 'true')
      const name = document.createElement('span')
      name.className = 'tp-name'
      name.textContent = t.label
      pick.append(dot, name)
      const pin = document.createElement('button')
      pin.type = 'button'
      pin.className = 'tp-pin'
      pin.dataset.tpPin = t.id
      pin.setAttribute('aria-pressed', 'true')
      pin.setAttribute('aria-label', `Unfavorite ${t.label}`)
      pin.textContent = '★'
      row.append(pick, pin)
      favGrid.appendChild(row)
    })
  }

  const applyFilters = () => {
    const q = (search?.value || '').trim().toLowerCase()
    let dCount = 0
    let lCount = 0
    darkSec
      ?.querySelectorAll<HTMLElement>('.tp-item')
      .forEach((el) => {
        const show =
          (modeFilter === 'all' || modeFilter === 'dark') &&
          (!q || (el.dataset.tpQ || '').includes(q))
        el.hidden = !show
        if (show) dCount++
      })
    lightSec
      ?.querySelectorAll<HTMLElement>('.tp-item')
      .forEach((el) => {
        const show =
          (modeFilter === 'all' || modeFilter === 'light') &&
          (!q || (el.dataset.tpQ || '').includes(q))
        el.hidden = !show
        if (show) lCount++
      })
    if (darkSec) darkSec.hidden = dCount === 0
    if (lightSec) lightSec.hidden = lCount === 0
    renderFavs()
    if (emptyEl) emptyEl.hidden = dCount + lCount > 0
  }

  const setOpen = (open: boolean) => {
    panel.hidden = !open
    trigger.setAttribute('aria-expanded', String(open))
    if (open) {
      position()
      applyFilters()
      search?.focus()
    }
  }

  syncPins()
  applyFilters()

  trigger.addEventListener('click', (e) => {
    e.stopPropagation()
    setOpen(panel.hidden)
  })

  panel.addEventListener('click', (e) => {
    e.stopPropagation()
    const target = e.target as HTMLElement

    const pick = target.closest<HTMLButtonElement>('[data-tp-pick]')
    if (pick?.dataset.tpPick) {
      const applied = applyTheme(pick.dataset.tpPick)
      document.dispatchEvent(
        new CustomEvent('shell:toast', {
          detail: { message: applied.label }
        })
      )
      return
    }

    const pin = target.closest<HTMLButtonElement>('[data-tp-pin]')
    if (pin?.dataset.tpPin) {
      const id = pin.dataset.tpPin
      if (favs.has(id)) favs.delete(id)
      else favs.add(id)
      saveFavs()
      syncPins()
      renderFavs()
      return
    }

    const filter = target.closest<HTMLButtonElement>(
      '[data-tp-filter]'
    )
    if (filter?.dataset.tpFilter) {
      modeFilter = filter.dataset.tpFilter as 'all' | 'dark' | 'light'
      panel
        .querySelectorAll<HTMLButtonElement>('[data-tp-filter]')
        .forEach((b) => {
          if (b === filter) b.dataset.active = 'true'
          else delete b.dataset.active
        })
      applyFilters()
    }
  })

  search?.addEventListener('input', applyFilters)

  shuffleBtn?.addEventListener('click', () => {
    const cur = loadSavedPreset()
    const pool = THEMES.filter(
      (t) =>
        t.id !== cur &&
        (modeFilter === 'all' || t.mode === modeFilter)
    )
    if (!pool.length) return
    const picked = applyTheme(
      pool[Math.floor(Math.random() * pool.length)].id
    )
    document.dispatchEvent(
      new CustomEvent('shell:toast', {
        detail: { message: picked.label }
      })
    )
  })

  glowToggle?.addEventListener('change', () =>
    applyGlow(Boolean(glowToggle.checked))
  )

  window.addEventListener(
    'resize',
    () => {
      if (!panel.hidden) position()
    },
    { passive: true }
  )

  document.addEventListener('click', (e) => {
    if (!panel.hidden && !root.contains(e.target as Node))
      setOpen(false)
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false)
      return
    }
    const tag = (e.target as HTMLElement | null)?.tagName || ''
    const typing =
      tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
    if (
      !typing &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      e.key.toLowerCase() === 't'
    ) {
      e.preventDefault()
      setOpen(panel.hidden)
    }
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThemePicker)
} else {
  initThemePicker()
}
