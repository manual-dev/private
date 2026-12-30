function closeComposeDialog(): void {
  const el = document.getElementById('soc-compose-dialog')
  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function setupComposeDialog(): () => void {
  const onOpen = () => {
    const dialog = document.getElementById('soc-compose-dialog')
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal()
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeComposeDialog()
    }
  }

  document.addEventListener('social:open-compose', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('social:open-compose', onOpen)
    document.removeEventListener('keydown', onKeydown)
  }
}

export function closeComposeModal(): void {
  closeComposeDialog()
}

export function dismissComposeDialog(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeComposeDialog()
  }
}

export function syncSubmitState(): void {
  const submitBtn = document.getElementById('soc-modal-submit')
  const mainText = document.getElementById('soc-modal-text')
  const photoInput = document.getElementById('soc-photo-src-hidden')
  const pollQ = document.getElementById('soc-pb-q')
  if (!(submitBtn instanceof HTMLButtonElement)) {
    return
  }
  const hasText =
    mainText instanceof HTMLTextAreaElement &&
    mainText.value.trim().length > 0
  const hasPhoto =
    photoInput instanceof HTMLInputElement &&
    photoInput.value.trim().length > 0
  const hasPoll =
    pollQ instanceof HTMLInputElement && pollQ.value.trim().length > 0
  submitBtn.disabled = !(hasText || hasPhoto || hasPoll)
}

export function addThreadNote(): void {
  const list = document.getElementById('soc-thread-drafts')
  if (!list) {
    return
  }
  const slot = document.createElement('textarea')
  slot.name = 'extraNotes'
  slot.rows = 2
  slot.placeholder = 'Add another note in this thread…'
  slot.setAttribute('aria-label', 'Additional thread note')
  slot.style.width = '100%'
  slot.style.marginTop = '8px'
  list.append(slot)
  slot.focus()
}

export function removeQuoteDraft(): void {
  const draft = document.getElementById('soc-quote-draft')
  if (draft) {
    draft.hidden = true
  }
}

export function togglePhotoPanel(): void {
  const drawer = document.getElementById('soc-photo-drawer')
  if (drawer) {
    drawer.hidden = !drawer.hidden
  }
}

export function togglePollPanel(): void {
  const builder = document.getElementById('soc-poll-builder')
  if (builder) {
    builder.hidden = !builder.hidden
  }
}

export function removePoll(): void {
  const builder = document.getElementById('soc-poll-builder')
  const q = document.getElementById('soc-pb-q')
  if (q instanceof HTMLInputElement) {
    q.value = ''
  }
  if (builder) {
    builder.hidden = true
  }
  syncSubmitState()
}

export function addPresetPhoto(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!btn) {
    return
  }
  const src = btn.dataset.modalPresetSrc ?? ''
  const altText = btn.dataset.modalPresetAlt ?? ''
  const draft = document.getElementById('soc-photo-draft')
  const img = document.getElementById('soc-pd-img')
  const alt = document.getElementById('soc-pd-alt')
  const hidden = document.getElementById('soc-photo-src-hidden')

  if (img instanceof HTMLImageElement) {
    img.src = src
  }
  if (hidden instanceof HTMLInputElement) {
    hidden.value = src
  }
  if (alt instanceof HTMLInputElement) {
    alt.value = altText
  }
  if (draft) {
    draft.hidden = false
  }
  syncSubmitState()
}

export function addPhotoUrl(): void {
  const input = document.getElementById('soc-photo-url')
  const url =
    input instanceof HTMLInputElement ? input.value.trim() : ''
  if (!url) {
    return
  }
  const draft = document.getElementById('soc-photo-draft')
  const img = document.getElementById('soc-pd-img')
  const hidden = document.getElementById('soc-photo-src-hidden')

  if (img instanceof HTMLImageElement) {
    img.src = url
  }
  if (hidden instanceof HTMLInputElement) {
    hidden.value = url
  }
  if (draft) {
    draft.hidden = false
  }
  syncSubmitState()
}

export function removeDraftPhoto(): void {
  const draft = document.getElementById('soc-photo-draft')
  const hidden = document.getElementById('soc-photo-src-hidden')
  if (hidden instanceof HTMLInputElement) {
    hidden.value = ''
  }
  if (draft) {
    draft.hidden = true
  }
  syncSubmitState()
}
