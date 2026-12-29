export function filterBenchNav(event: Event): void {
  const input = event.currentTarget

  if (!(input instanceof HTMLInputElement)) {
    return
  }

  const query = input.value.trim().toLowerCase()

  for (const item of document.querySelectorAll<HTMLElement>('[data-bench-item]')) {
    const text = (item.dataset.benchItem ?? '').toLowerCase()
    item.hidden = Boolean(query) && !text.includes(query)
  }

  for (const group of document.querySelectorAll<HTMLElement>('[data-bench-group]')) {
    const visible = group.querySelectorAll('[data-bench-item]:not([hidden])').length
    group.hidden = visible === 0
  }
}

export function changeBenchTheme(event: Event): void {
  const select = event.currentTarget

  if (!(select instanceof HTMLSelectElement)) {
    return
  }

  const link = document.getElementById('theme-stylesheet')

  if (link instanceof HTMLLinkElement) {
    link.href = `/static/sense/themes/${select.value}.css`
  }

  for (const frame of document.querySelectorAll<HTMLIFrameElement>('iframe[data-bench-frame]')) {
    const doc = frame.contentDocument
    const childLink = doc?.getElementById('theme-stylesheet')

    if (childLink instanceof HTMLLinkElement) {
      childLink.href = `/static/sense/themes/${select.value}.css`
    }
  }
}

export function toggleBenchDir(event: Event): void {
  const root = document.getElementById('bench-stage')
  const btn = event.currentTarget

  if (!root) {
    return
  }

  const isRtl = root.getAttribute('dir') === 'rtl'
  root.setAttribute('dir', isRtl ? 'ltr' : 'rtl')

  if (btn instanceof HTMLElement) {
    btn.dataset.active = isRtl ? 'false' : 'true'
  }
}

export function toggleBenchStress(event: Event): void {
  const root = document.getElementById('bench-stage')
  const btn = event.currentTarget

  if (!root) {
    return
  }

  const active = root.dataset.stress === 'true'
  root.dataset.stress = active ? 'false' : 'true'

  if (btn instanceof HTMLElement) {
    btn.dataset.active = active ? 'false' : 'true'
  }
}

export function setBenchViewport(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const width = btn.dataset.viewport ?? '100%'
  const stage = document.getElementById('bench-stage')

  if (stage) {
    if (width === '100%') {
      stage.style.removeProperty('max-inline-size')
    } else {
      stage.style.maxInlineSize = width
    }
  }

  for (const item of document.querySelectorAll<HTMLElement>('[data-viewport]')) {
    item.dataset.active = item === btn ? 'true' : 'false'
  }
}

export function setBenchElevation(event: Event): void {
  const select = event.currentTarget

  if (!(select instanceof HTMLSelectElement)) {
    return
  }

  const stage = document.getElementById('bench-stage')

  if (!stage) {
    return
  }

  if (select.value === 'canvas') {
    delete stage.dataset.layer
    delete stage.dataset.elevated
    return
  }

  stage.dataset.layer = select.value
  stage.dataset.elevated = 'true'
}

export function toggleBenchGlow(event: Event): void {
  const root = document.documentElement
  const btn = event.currentTarget
  const current = root.dataset.glow === 'off' ? 'on' : 'off'
  root.dataset.glow = current

  if (btn instanceof HTMLElement) {
    btn.dataset.active = current === 'on' ? 'true' : 'false'
  }
}
