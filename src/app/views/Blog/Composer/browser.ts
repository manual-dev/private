export function openComposer(): void {
  document.dispatchEvent(new CustomEvent('blog:open-composer'))
}

export function hideComposer(): void {
  document.dispatchEvent(new CustomEvent('blog:close-composer'))
}

export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('blog:click', { detail: ev }))
}

export function dismissComposer(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    document.dispatchEvent(new CustomEvent('blog:close-composer'))
  }
}

export function switchComposerMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.composerMode

  if (mode) {
    document.dispatchEvent(
      new CustomEvent('blog:composer-mode', { detail: { mode } })
    )
  }
}

export function chooseCover(ev: Event): void {
  const coverBtn = ev.currentTarget as HTMLElement | null

  if (!coverBtn?.dataset.coverUrl) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('blog:choose-cover', {
      detail: {
        url: coverBtn.dataset.coverUrl,
        alt: coverBtn.dataset.coverAlt,
        el: coverBtn
      }
    })
  )
}

export function refreshComposerStats(): void {
  document.dispatchEvent(new CustomEvent('blog:composer-stats'))
}

export function publishPost(ev: Event): void {
  ev.preventDefault()
  const form = ev.currentTarget as HTMLFormElement | null

  document.dispatchEvent(
    new CustomEvent('blog:publish-post', { detail: { form } })
  )
}
