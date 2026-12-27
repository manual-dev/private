export function handleDrafts(ev: Event): void {
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-remove-draft]'
  )
  const idx = btn?.dataset.removeDraft
  if (idx === undefined) return
  document.dispatchEvent(
    new CustomEvent('social:remove-draft', { detail: { index: Number(idx) } })
  )
}

export function updateDrafts(ev: Event): void {
  const target = (ev.target as Element | null)?.closest<HTMLTextAreaElement>(
    '[data-draft-index]'
  )
  if (!target?.dataset.draftIndex) return
  document.dispatchEvent(
    new CustomEvent('social:update-draft', {
      detail: { index: Number(target.dataset.draftIndex), value: target.value }
    })
  )
}

export function closeComposeModal(): void {
  document.dispatchEvent(new CustomEvent('social:close-compose-modal'))
}

export function dismissComposeDialog(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('social:close-compose-modal'))
  }
}

export function addThreadNote(): void {
  document.dispatchEvent(new CustomEvent('social:add-thread-note'))
}

export function removeQuoteDraft(): void {
  document.dispatchEvent(new CustomEvent('social:remove-quote-draft'))
}

export function togglePhotoPanel(): void {
  document.dispatchEvent(new CustomEvent('social:toggle-photo-panel'))
}

export function togglePollPanel(): void {
  document.dispatchEvent(new CustomEvent('social:toggle-poll-panel'))
}

export function removePoll(): void {
  document.dispatchEvent(new CustomEvent('social:remove-poll'))
}

export function updatePollBuilder(): void {
  document.dispatchEvent(new CustomEvent('social:update-poll-builder'))
}

export function addPresetPhoto(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('social:add-preset-photo', {
      detail: {
        src: btn.dataset.modalPresetSrc ?? '',
        alt: btn.dataset.modalPresetAlt ?? '',
        caption: btn.dataset.modalPresetCaption ?? ''
      }
    })
  )
}

export function addPhotoUrl(): void {
  document.dispatchEvent(new CustomEvent('social:add-photo-url'))
}

export function removeDraftPhoto(): void {
  document.dispatchEvent(new CustomEvent('social:remove-draft-photo'))
}

export function closeAltPopover(): void {
  document.dispatchEvent(new CustomEvent('social:close-alt-popover'))
}

export function closeLightbox(): void {
  document.dispatchEvent(new CustomEvent('social:close-lightbox'))
}

export function dismissLightbox(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('social:close-lightbox'))
  }
}

export function prevLightboxSlide(): void {
  document.dispatchEvent(new CustomEvent('social:prev-lightbox'))
}

export function nextLightboxSlide(): void {
  document.dispatchEvent(new CustomEvent('social:next-lightbox'))
}

export function submitModalPost(ev: Event): void {
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('social:submit-modal-post'))
}
