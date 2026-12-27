function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function closeDialog(id: string): void {
  const el = document.getElementById(id)

  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function handleDrafts(): void {}

export function updateDrafts(): void {}

export function closeComposeModal(): void {
  closeDialog('soc-compose-dialog')
}

export function dismissComposeDialog(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeDialog('soc-compose-dialog')
  }
}

export function addThreadNote(): void {
  showToast('Added thread slot')
}

export function removeQuoteDraft(): void {
  const draft = document.getElementById('soc-quote-draft')
  if (draft) draft.hidden = true
}

export function togglePhotoPanel(): void {
  const drawer = document.getElementById('soc-photo-drawer')
  if (drawer) drawer.hidden = !drawer.hidden
}

export function togglePollPanel(): void {
  const builder = document.getElementById('soc-poll-builder')
  if (builder) builder.hidden = !builder.hidden
}

export function removePoll(): void {
  const builder = document.getElementById('soc-poll-builder')
  if (builder) builder.hidden = true
}

export function updatePollBuilder(): void {}

export function addPresetPhoto(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!btn) return
  const draft = document.getElementById('soc-photo-draft')
  const img = document.getElementById('soc-pd-img')
  const alt = document.getElementById('soc-pd-alt')

  if (img instanceof HTMLImageElement) {
    img.src = btn.dataset.modalPresetSrc ?? ''
  }

  if (alt instanceof HTMLInputElement) {
    alt.value = btn.dataset.modalPresetAlt ?? ''
  }

  if (draft) draft.hidden = false
}

export function addPhotoUrl(): void {
  const input = document.getElementById('soc-photo-url')
  const url = input instanceof HTMLInputElement ? input.value.trim() : ''
  if (!url) return
  const draft = document.getElementById('soc-photo-draft')
  const img = document.getElementById('soc-pd-img')

  if (img instanceof HTMLImageElement) {
    img.src = url
  }

  if (draft) draft.hidden = false
}

export function removeDraftPhoto(): void {
  const draft = document.getElementById('soc-photo-draft')
  if (draft) draft.hidden = true
}

export function closeAltPopover(): void {
  const pop = document.getElementById('soc-alt-popover')
  if (pop) pop.hidden = true
}

export function closeLightbox(): void {
  closeDialog('soc-lightbox')
}

export function dismissLightbox(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeDialog('soc-lightbox')
  }
}

export function prevLightboxSlide(): void {}

export function nextLightboxSlide(): void {}

export function submitModalPost(ev: Event): void {
  ev.preventDefault()
  const form = document.getElementById('soc-modal-form')

  if (form instanceof HTMLFormElement) {
    form.reset()
  }

  closeDialog('soc-compose-dialog')
  showToast('Note published')
}
