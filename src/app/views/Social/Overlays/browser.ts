function closeDialog(id: string): void {
  const el = document.getElementById(id)

  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function closeComposeModal(): void {
  closeDialog('soc-compose-dialog')
}

export function dismissComposeDialog(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeDialog('soc-compose-dialog')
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
    mainText instanceof HTMLTextAreaElement && mainText.value.trim().length > 0
  const hasPhoto =
    photoInput instanceof HTMLInputElement && photoInput.value.trim().length > 0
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
  const url = input instanceof HTMLInputElement ? input.value.trim() : ''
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

export function closeAltPopover(): void {
  const pop = document.getElementById('soc-alt-popover')
  if (pop) {
    pop.hidden = true
  }
}

export function closeLightbox(): void {
  closeDialog('soc-lightbox')
}

export function dismissLightbox(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeDialog('soc-lightbox')
  }
}

export function stepLightbox(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLElement)) {
    return
  }
  const dialog = document.getElementById('soc-lightbox')
  if (!(dialog instanceof HTMLDialogElement)) {
    return
  }
  const postId = dialog.dataset.postId ?? ''
  if (!postId) {
    return
  }
  const items = Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      `[data-lightbox-open][data-post-id="${CSS.escape(postId)}"]`
    )
  )
  if (items.length < 2) {
    return
  }
  const cur = Number.parseInt(dialog.dataset.photoIndex ?? '0', 10) || 0
  const dir = btn.dataset.dir === 'prev' ? -1 : 1
  const nextIdx = (cur + dir + items.length) % items.length
  const nextBtn = items[nextIdx]
  if (!nextBtn) {
    return
  }
  dialog.dataset.photoIndex = String(nextIdx)
  const img = document.getElementById('soc-lb-img')
  const cap = document.getElementById('soc-lb-caption')
  const alt = document.getElementById('soc-lb-alt')
  const meta = document.getElementById('soc-lb-meta')
  const counter = document.getElementById('soc-lb-counter')
  if (img instanceof HTMLImageElement) {
    img.src = nextBtn.dataset.src ?? ''
    img.alt = nextBtn.dataset.alt ?? ''
  }
  if (cap) {
    cap.textContent = nextBtn.dataset.caption ?? ''
  }
  if (alt) {
    alt.textContent = nextBtn.dataset.alt ?? ''
  }
  if (meta) {
    meta.textContent = nextBtn.dataset.meta ?? ''
  }
  if (counter) {
    counter.textContent = `${nextIdx + 1} / ${items.length}`
  }
}
