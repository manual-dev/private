import { rememberOpener, restoreOpener } from '../_internal/focus.ts'

interface DynamicLightboxDetail {
  src?: string
  caption?: string
  cap?: string
  alt?: string
  items?: Array<{ src: string; alt?: string; caption?: string }>
  index?: number
}

function renderDynamicSlide(
  dialog: HTMLElement,
  src: string,
  alt: string,
  caption: string
): void {
  const slides = dialog.querySelector('[data-lightbox-slides]')

  if (!slides) {
    return
  }

  slides.replaceChildren()
  const figure = document.createElement('figure')
  figure.dataset.lightboxSlide = ''
  const img = document.createElement('img')
  img.src = src
  img.alt = alt
  img.referrerPolicy = 'no-referrer'
  img.style.maxWidth = '100%'
  img.style.maxHeight = '76dvh'
  img.style.objectFit = 'contain'
  figure.appendChild(img)

  if (caption) {
    const cap = document.createElement('figcaption')
    cap.textContent = caption
    figure.appendChild(cap)
  }

  slides.appendChild(figure)
}

export function setupLightbox(this: HTMLElement): () => void {
  const dialog = this
  const openEvent = dialog.dataset.openEvent

  if (!openEvent) {
    return () => {}
  }

  const onOpen = (ev: Event) => {
    if (!(dialog instanceof HTMLDialogElement)) {
      return
    }

    const detail =
      (ev as CustomEvent<DynamicLightboxDetail>).detail ?? {}

    if (detail.items && detail.items.length > 0) {
      const start = Math.max(
        0,
        Math.min(detail.index ?? 0, detail.items.length - 1)
      )
      const slides = dialog.querySelector('[data-lightbox-slides]')

      if (slides) {
        slides.replaceChildren()

        for (const [idx, item] of detail.items.entries()) {
          const figure = document.createElement('figure')
          figure.dataset.lightboxSlide = ''
          figure.hidden = idx !== start
          const img = document.createElement('img')
          img.src = item.src
          img.alt = item.alt ?? ''
          img.referrerPolicy = 'no-referrer'
          img.style.maxWidth = '100%'
          img.style.maxHeight = '76dvh'
          img.style.objectFit = 'contain'
          figure.appendChild(img)

          if (item.caption) {
            const cap = document.createElement('figcaption')
            cap.textContent = item.caption
            figure.appendChild(cap)
          }

          slides.appendChild(figure)
        }
      }

      const counter = dialog.querySelector('[data-lightbox-counter]')

      if (counter) {
        counter.textContent = `${start + 1} / ${detail.items.length}`
      }
    } else if (detail.src) {
      renderDynamicSlide(
        dialog,
        detail.src,
        detail.alt ?? detail.caption ?? detail.cap ?? '',
        detail.caption ?? detail.cap ?? ''
      )
      const counter = dialog.querySelector('[data-lightbox-counter]')

      if (counter) {
        counter.textContent = '1 / 1'
      }
    }

    if (!dialog.open) {
      rememberOpener(dialog)
      dialog.showModal()
    }
  }

  document.addEventListener(openEvent, onOpen)

  return () => {
    document.removeEventListener(openEvent, onOpen)
  }
}

export function closeLightbox(event: Event): void {
  const target = event.currentTarget

  if (!(target instanceof HTMLElement)) {
    return
  }

  const dialog = target.closest('dialog')

  if (dialog instanceof HTMLDialogElement && dialog.open) {
    dialog.close()
    restoreOpener(dialog)
  }
}

export function dismissLightboxBackdrop(event: Event): void {
  const target = event.target
  const current = event.currentTarget

  if (
    target instanceof HTMLDialogElement &&
    target === current &&
    target.open
  ) {
    target.close()
    restoreOpener(target)
  }
}

export function stepLightbox(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const dialog = btn.closest('dialog')

  if (!dialog) {
    return
  }

  const dir = Number(btn.dataset.step || '1')
  const slides = [
    ...dialog.querySelectorAll<HTMLElement>('[data-lightbox-slide]')
  ]

  if (slides.length <= 1) {
    return
  }

  const current = Math.max(
    0,
    slides.findIndex((slide) => !slide.hidden)
  )
  const next = (current + dir + slides.length) % slides.length

  for (const [idx, slide] of slides.entries()) {
    slide.hidden = idx !== next
  }

  const counter = dialog.querySelector('[data-lightbox-counter]')

  if (counter) {
    counter.textContent = `${next + 1} / ${slides.length}`
  }
}

export function handleLightboxKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  const dialog = event.currentTarget

  if (!(dialog instanceof HTMLElement)) {
    return
  }

  if (event.key === 'ArrowLeft') {
    dialog
      .querySelector<HTMLButtonElement>('[data-step="-1"]')
      ?.click()
    return
  }

  if (event.key === 'ArrowRight') {
    dialog
      .querySelector<HTMLButtonElement>('[data-step="1"]')
      ?.click()
  }
}
