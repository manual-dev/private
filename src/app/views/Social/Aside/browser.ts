export function closeProfile(): void {
  document.dispatchEvent(new CustomEvent('social:close-profile'))
}

export function filterProfilePosts(): void {
  document.dispatchEvent(new CustomEvent('social:filter-profile-posts'))
}

export function clearProfileFilter(): void {
  document.dispatchEvent(new CustomEvent('social:clear-profile-filter'))
}

export function filterByTag(ev: Event): void {
  const tag = (ev.currentTarget as HTMLElement | null)?.dataset.filterTag
  if (!tag) return
  document.dispatchEvent(
    new CustomEvent('social:filter-tag', { detail: { tag } })
  )
}

export function searchFeed(ev: Event): void {
  const input = ev.currentTarget as HTMLInputElement | null
  if (!input) return
  document.dispatchEvent(
    new CustomEvent('social:search-feed', { detail: { query: input.value } })
  )
}

export function toggleFollow(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const memberId = btn?.dataset.followBtn
  if (!btn || !memberId) return
  document.dispatchEvent(
    new CustomEvent('social:toggle-follow', { detail: { btn, memberId } })
  )
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openProfile(ev: Event): void {
  document.dispatchEvent(
    new CustomEvent('social:open-profile', { detail: ev })
  )
}
