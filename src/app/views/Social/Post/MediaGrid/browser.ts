export function openLightbox(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  document.dispatchEvent(
    new CustomEvent('social:open-lightbox', {
      detail: {
        postId: btn.dataset.postId ?? '',
        photoIndex:
          Number.parseInt(btn.dataset.photoIndex ?? '0', 10) || 0,
        src: btn.dataset.src ?? '',
        caption: btn.dataset.caption ?? '',
        alt: btn.dataset.alt ?? '',
        meta: btn.dataset.meta ?? '',
        author: btn.dataset.author ?? ''
      }
    })
  )
}

export function openAltPopover(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  document.dispatchEvent(
    new CustomEvent('social:open-alt-popover', {
      detail: { altText: btn.dataset.altText ?? '' }
    })
  )
}
