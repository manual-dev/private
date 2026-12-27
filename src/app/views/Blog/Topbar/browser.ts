export function toggleCurrentSave(): void {
  document.dispatchEvent(new CustomEvent('blog:toggle-current-save'))
}

export function copyPostLink(): void {
  document.dispatchEvent(new CustomEvent('blog:copy-post-link'))
}

export function deleteCurrentPost(): void {
  document.dispatchEvent(new CustomEvent('blog:delete-current-post'))
}

export function showIndex(): void {
  document.dispatchEvent(new CustomEvent('blog:show-index'))
}

export function selectFilter(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const filter = btn?.dataset.filter

  if (!filter) {
    return
  }

  document.dispatchEvent(
    new CustomEvent('blog:select-filter', { detail: { filter } })
  )
}

export function showComposer(): void {
  document.dispatchEvent(new CustomEvent('blog:open-composer'))
}

export function searchPosts(ev: Event): void {
  const input = ev.currentTarget as HTMLInputElement | null

  if (input) {
    document.dispatchEvent(
      new CustomEvent('blog:search-posts', { detail: { query: input.value } })
    )
  }
}

export function toggleAside(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-aside'))
}
