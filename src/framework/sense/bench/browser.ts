const THEME_COOKIE = 'dforum-theme'
const GLOW_COOKIE = 'dforum-glow'
const ONE_YEAR = 31536000
const themeCssCache = new Map<string, string>()

const LAYER_LABELS: Record<string, string> = {
  '0': 'L0 · --bg',
  '1': 'L1 · --pane-tint',
  '2': 'L2 · --panel-bg',
  '3': 'L3 · --surface',
  '4': 'L4 · --surface-foot'
}

const LAYER_TOKENS: Record<string, string> = {
  '0': '--layer-0',
  '1': '--layer-1',
  '2': '--layer-2',
  '3': '--layer-3',
  '4': '--layer-4'
}

function getShell(): HTMLElement | null {
  return document.getElementById('shell')
}

function getEnv(): HTMLElement | null {
  return document.getElementById('bench-env')
}

function setCookie(name: string, value: string): void {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax`
}

function snapshotScrollPositions(): Array<[HTMLElement, number]> {
  const saved: Array<[HTMLElement, number]> = []
  const body = document.getElementById('window-body')

  if (body) {
    saved.push([body, body.scrollTop])
  }

  const sidebar = document.getElementById('window-sidebar')
  const sidebarScroll = sidebar?.querySelector<HTMLElement>(
    '[class*="paneScroll"]'
  )

  if (sidebarScroll) {
    saved.push([sidebarScroll, sidebarScroll.scrollTop])
  }

  return saved
}

function restoreScrollPositions(
  saved: Array<[HTMLElement, number]>
): void {
  for (const [el, top] of saved) {
    el.scrollTop = top
  }
}

function getOrCreateLiveThemeStyle(): HTMLStyleElement {
  const existing = document.getElementById('theme-live-override')

  if (existing instanceof HTMLStyleElement) {
    return existing
  }

  const style = document.createElement('style')
  style.id = 'theme-live-override'
  document.head.appendChild(style)

  return style
}

async function swapThemeStylesheet(themeId: string): Promise<void> {
  const href = `/static/sense/themes/${themeId}.css`
  const savedScroll = snapshotScrollPositions()
  let cssText = themeCssCache.get(themeId)

  if (!cssText) {
    const res = await fetch(href, { cache: 'force-cache' })

    if (!res.ok) {
      return
    }

    cssText = await res.text()
    themeCssCache.set(themeId, cssText)
  }

  const style = getOrCreateLiveThemeStyle()
  style.textContent = cssText
  restoreScrollPositions(savedScroll)
  requestAnimationFrame(() => restoreScrollPositions(savedScroll))
}

function updateThemeUI(
  themeId: string,
  mode: string,
  label: string
): void {
  const shell = getShell()

  if (shell) {
    shell.dataset.preset = themeId
    shell.dataset.theme = mode
  }

  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-theme-label]'
  )) {
    el.textContent = label
  }

  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-theme-mode]'
  )) {
    el.textContent = mode
  }

  for (const dot of document.querySelectorAll<HTMLElement>(
    '[data-theme-accent-dot]'
  )) {
    dot.dataset.swatchAccent = themeId
  }

  for (const dot of document.querySelectorAll<HTMLElement>(
    '[data-theme-panel-dot]'
  )) {
    dot.dataset.swatchPanel = themeId
  }

  for (const option of document.querySelectorAll<HTMLElement>(
    '[data-apply-theme]'
  )) {
    const active = option.dataset.applyTheme === themeId
    option.dataset.active = String(active)
    option.setAttribute('aria-pressed', String(active))
  }
}

function syncStageFlags(): void {
  const env = getEnv()
  const stage = document.getElementById('bench-stage')
  const bar = document.querySelector<HTMLElement>(
    '[data-stage-flags]'
  )

  if (!env || !stage || !bar) {
    return
  }

  const vp = stage.dataset.viewport ?? '100%'
  const stress = env.dataset.stress === 'true'
  const rtl = env.dataset.dir === 'rtl'

  const vpBadge = bar.querySelector<HTMLElement>(
    '[data-viewport-badge]'
  )
  const stressBadge = bar.querySelector<HTMLElement>(
    '[data-stress-badge]'
  )
  const dirBadge = bar.querySelector<HTMLElement>('[data-dir-badge]')

  const showVp = vp !== '100%'

  if (vpBadge) {
    vpBadge.textContent = `Viewport · ${vp}`
    vpBadge.hidden = !showVp
  }

  if (stressBadge) {
    stressBadge.hidden = !stress
  }

  if (dirBadge) {
    dirBadge.hidden = !rtl
  }

  bar.hidden = !showVp && !stress && !rtl
}

export function filterBenchNav(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const query = input.value.trim().toLowerCase()

  for (const item of document.querySelectorAll<HTMLElement>(
    '[data-bench-item]'
  )) {
    const text = (item.dataset.benchItem ?? '').toLowerCase()
    item.hidden = Boolean(query) && !text.includes(query)
  }

  for (const group of document.querySelectorAll<HTMLElement>(
    '[data-bench-group]'
  )) {
    const visible = group.querySelectorAll(
      '[data-bench-item]:not([hidden])'
    ).length
    group.hidden = visible === 0
    const countEl = group.querySelector<HTMLElement>(
      '[data-group-count]'
    )

    if (countEl) {
      countEl.textContent = String(visible)
    }
  }
}

export function applyBenchTheme(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const themeId = btn.dataset.applyTheme
  const mode = btn.dataset.applyMode ?? 'dark'
  const label = btn.dataset.applyLabel ?? themeId ?? ''

  if (!themeId) {
    return
  }

  updateThemeUI(themeId, mode, label)
  setCookie(THEME_COOKIE, themeId)
  void swapThemeStylesheet(themeId)

  const popover = btn.closest<HTMLElement>('[popover]')

  if (popover && typeof popover.hidePopover === 'function') {
    popover.hidePopover()
  }
}

export function setBenchElevation(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const layer = btn.dataset.layerValue ?? '2'
  const env = getEnv()

  if (!env) {
    return
  }

  env.dataset.layer = layer

  const label = LAYER_LABELS[layer] ?? `L${layer}`
  const token = LAYER_TOKENS[layer] ?? '--layer-2'

  for (const chip of document.querySelectorAll<HTMLElement>(
    '[data-layer-value]'
  )) {
    const active = chip.dataset.layerValue === layer
    chip.dataset.active = String(active)
    chip.setAttribute('aria-pressed', String(active))
  }

  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-layer-label]'
  )) {
    el.textContent = label
  }

  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-layer-swatch]'
  )) {
    el.dataset.tokenPreview = token
  }
}

export function setBenchDir(event: Event): void {
  const env = getEnv()
  const btn = event.currentTarget

  if (!env || !(btn instanceof HTMLElement)) {
    return
  }

  const dir = btn.dataset.dirValue === 'rtl' ? 'rtl' : 'ltr'
  env.dataset.dir = dir

  for (const canvas of document.querySelectorAll<HTMLElement>(
    '[data-bench-canvas]'
  )) {
    canvas.setAttribute('dir', dir)
  }

  for (const item of document.querySelectorAll<HTMLElement>(
    '[data-dir-value]'
  )) {
    const active = item.dataset.dirValue === dir
    item.dataset.active = String(active)
    item.setAttribute('aria-pressed', String(active))
  }

  syncStageFlags()
}

export function toggleBenchGlow(): void {
  const shell = getShell()

  if (!shell) {
    return
  }

  const nextGlow = shell.dataset.glow !== 'true'
  shell.dataset.glow = String(nextGlow)

  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-glow-toggle]'
  )) {
    el.dataset.active = String(nextGlow)
    el.setAttribute('aria-pressed', String(nextGlow))
  }

  setCookie(GLOW_COOKIE, String(nextGlow))
}

export function setBenchScale(event: Event): void {
  const env = getEnv()
  const btn = event.currentTarget

  if (!env || !(btn instanceof HTMLElement)) {
    return
  }

  const stress = btn.dataset.scaleValue === '200'
  env.dataset.stress = String(stress)

  for (const item of document.querySelectorAll<HTMLElement>(
    '[data-scale-value]'
  )) {
    const active =
      item.dataset.scaleValue === (stress ? '200' : '100')
    item.dataset.active = String(active)
    item.setAttribute('aria-pressed', String(active))
  }

  syncStageFlags()
}

export function setBenchViewport(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const width = btn.dataset.viewport ?? '100%'
  const stage = document.getElementById('bench-stage')

  if (stage) {
    stage.dataset.viewport = width
    stage.dataset.constrained = width === '100%' ? 'false' : 'true'
  }

  for (const item of document.querySelectorAll<HTMLElement>(
    '[data-viewport]'
  )) {
    const active = item === btn
    item.dataset.active = String(active)
    item.setAttribute('aria-pressed', String(active))
  }

  syncStageFlags()
}

export function toggleStoryCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const id = btn.dataset.storyCodeToggle

  if (!id) {
    return
  }

  const panel = document.getElementById(`story-code-${id}`)

  if (!panel) {
    return
  }

  const nextOpen = panel.hidden
  panel.hidden = !nextOpen
  btn.dataset.active = String(nextOpen)
  btn.setAttribute('aria-expanded', String(nextOpen))
}

if (
  typeof window !== 'undefined' &&
  typeof document !== 'undefined'
) {
  const w = window as unknown as { __senseStudioKeys?: boolean }

  if (!w.__senseStudioKeys) {
    w.__senseStudioKeys = true
    document.addEventListener('keydown', (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable

      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditable
      ) {
        const search = document.getElementById('bench-search')

        if (search instanceof HTMLInputElement) {
          event.preventDefault()
          search.focus()
          search.select()
        }
      } else if (
        event.key === 'Escape' &&
        target?.id === 'bench-search'
      ) {
        const search = target as HTMLInputElement

        if (search.value) {
          search.value = ''
          search.dispatchEvent(new Event('input', { bubbles: true }))
        } else {
          search.blur()
        }
      }
    })
  }
}
