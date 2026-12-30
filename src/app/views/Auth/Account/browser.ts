function setDirty(isDirty: boolean): void {
  const pill = document.getElementById('ac-dirty-pill')
  const saveBtn = document.getElementById(
    'ac-save-top-btn'
  ) as HTMLButtonElement | null
  if (pill) {
    pill.hidden = !isDirty
  }
  if (saveBtn) {
    saveBtn.disabled = !isDirty
  }
}

function updateLivePreview(): void {
  const nameInput = document.getElementById(
    'ac-name-input'
  ) as HTMLInputElement | null
  const noteInput = document.getElementById(
    'ac-note-input'
  ) as HTMLTextAreaElement | null
  const cityInput = document.getElementById(
    'ac-city-input'
  ) as HTMLInputElement | null
  const counter = document.getElementById('ac-note-count')

  const name = nameInput?.value.trim() || ''
  const note = noteInput?.value || ''
  const city = cityInput?.value.trim() || ''

  const sideName = document.getElementById('ac-side-name')
  const cardName = document.getElementById('ac-cp-name')
  const cardNote = document.getElementById('ac-cp-note')
  const cardCity = document.getElementById('ac-cp-city')

  if (sideName && name) {
    sideName.textContent = name
  }
  if (cardName && name) {
    cardName.textContent = name
  }
  if (cardNote) {
    cardNote.textContent = note || 'No status note yet.'
  }
  if (cardCity) {
    cardCity.textContent = city || 'City hidden'
  }
  if (counter) {
    counter.textContent = `${note.length}/120`
  }
}

export function selectSection(event: Event): void {
  const btn = event.currentTarget as HTMLElement | null
  const sectionId = btn?.getAttribute('data-account-section')
  if (!sectionId) {
    return
  }

  const root = document.getElementById('account')
  if (root) {
    root.dataset.section = sectionId
  }

  for (const navBtn of document.querySelectorAll<HTMLElement>(
    '[data-account-section]'
  )) {
    if (navBtn.getAttribute('data-account-section') === sectionId) {
      navBtn.setAttribute('aria-current', 'page')
    } else {
      navBtn.removeAttribute('aria-current')
    }
  }

  for (const panel of document.querySelectorAll<HTMLElement>(
    '[data-account-panel]'
  )) {
    panel.hidden =
      panel.getAttribute('data-account-panel') !== sectionId
  }

  const title = btn?.getAttribute('data-section-label')
  const desc = btn?.getAttribute('data-section-desc')
  const topTitle = document.getElementById('ac-top-title')
  const topSub = document.getElementById('ac-top-sub')
  if (topTitle && title) {
    topTitle.textContent = title
  }
  if (topSub && desc) {
    topSub.textContent = desc
  }
}

export function onProfileInput(): void {
  setDirty(true)
  updateLivePreview()
}

export function previewAvatarFile(event: Event): void {
  const input = event.currentTarget as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file || !file.type.startsWith('image/')) {
    return
  }

  const url = URL.createObjectURL(file)
  const img = document.getElementById(
    'ac-form-avatar'
  ) as HTMLImageElement | null
  if (img) {
    img.src = url
  }
}

export function copyHandle(event: Event): void {
  const btn = event.currentTarget as HTMLElement | null
  const handle = btn?.getAttribute('data-copy-handle') || ''
  if (!handle) {
    return
  }
  void navigator.clipboard?.writeText(handle)
  const label = btn?.querySelector('span')
  if (label) {
    const prev = label.textContent
    label.textContent = 'Copied!'
    window.setTimeout(() => {
      label.textContent = prev
    }, 1400)
  }
}

export function exportAccountJson(): void {
  const el = document.getElementById('account-export-data')
  const raw = el?.getAttribute('data-json')
  if (!raw) {
    return
  }
  const blob = new Blob([raw], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'dforum-account.json'
  document.body.append(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
