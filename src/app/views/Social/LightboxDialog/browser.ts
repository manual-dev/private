export interface LightboxDetail {
  postId: string
  photoIndex: number
  src: string
  caption: string
  alt: string
  meta: string
  author: string
}

function closeDialog(): void {
  const el = document.getElementById('soc-lightbox')
  if (el instanceof HTMLDialogElement && el.open) {
    el.close()
  }
}

export function closeLightbox(): void {
  closeDialog()
}

export function dismissLightbox(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeDialog()
  }
}

export function setupLightbox(): () => void {
  const onOpen = (ev: Event) => {
    const detail = (ev as CustomEvent<LightboxDetail>).detail
    if (!detail) {
      return
    }
    const dialog = document.getElementById('soc-lightbox')
    const img = document.getElementById('soc-lb-img')
    const author = document.getElementById('soc-lb-author')
    const meta = document.getElementById('soc-lb-meta')
    const cap = document.getElementById('soc-lb-caption')
    const alt = document.getElementById('soc-lb-alt')
    const counter = document.getElementById('soc-lb-counter')
    const prevBtn = document.getElementById('soc-lb-prev')
    const nextBtn = document.getElementById('soc-lb-next')

    const siblings = detail.postId
      ? document.querySelectorAll(
          `[data-lightbox-open][data-post-id="${CSS.escape(detail.postId)}"]`
        ).length
      : 1

    if (img instanceof HTMLImageElement) {
      img.src = detail.src
      img.alt = detail.alt
    }
    if (author) {
      author.textContent = detail.author
    }
    if (meta) {
      meta.textContent = detail.meta
    }
    if (cap) {
      cap.textContent = detail.caption
    }
    if (alt) {
      alt.textContent = detail.alt
    }
    if (counter) {
      counter.textContent =
        siblings > 1 ? `${detail.photoIndex + 1} / ${siblings}` : ''
    }
    if (prevBtn) {
      prevBtn.hidden = siblings < 2
    }
    if (nextBtn) {
      nextBtn.hidden = siblings < 2
    }
    if (dialog instanceof HTMLDialogElement) {
      dialog.dataset.postId = detail.postId
      dialog.dataset.photoIndex = String(detail.photoIndex)
      if (!dialog.open) {
        dialog.showModal()
      }
    }
  }
  const onKeydown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      closeDialog()
    }
  }

  document.addEventListener('social:open-lightbox', onOpen)
  document.addEventListener('keydown', onKeydown)

  return () => {
    document.removeEventListener('social:open-lightbox', onOpen)
    document.removeEventListener('keydown', onKeydown)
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
