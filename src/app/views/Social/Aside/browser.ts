import {
  activeSocial,
  applyFollowState,
  handleFilterTag,
  openProfile as parentOpenProfile,
  saveState,
  showToast
} from '../browser.ts'
import * as asideCss from './style.css'

export function closeProfile(): void {
  activeSocial?.showDiscover()
}

export function filterProfilePosts(): void {
  const rt = activeSocial
  if (!rt || !rt.openProfileId) {
    return
  }
  rt.activeAuthor = rt.openProfileId
  rt.activeTag = null
  rt.root.querySelector('#soc-prof-show-posts')?.setAttribute('aria-pressed', 'true')
  rt.root.querySelector('#soc-prof-clear')?.setAttribute('aria-pressed', 'false')
  rt.applyFilters()
}

export function clearProfileFilter(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.activeAuthor = null
  rt.root.querySelector('#soc-prof-show-posts')?.setAttribute('aria-pressed', 'false')
  rt.root.querySelector('#soc-prof-clear')?.setAttribute('aria-pressed', 'true')
  rt.applyFilters()
}

export function filterByTag(ev: Event): void {
  const tag = (ev.currentTarget as HTMLElement | null)?.dataset.filterTag
  if (tag) {
    handleFilterTag(tag)
  }
}

export function searchFeed(ev: Event): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.query = (ev.currentTarget as HTMLInputElement).value
  rt.applyFilters()
}

export function toggleFollow(ev: Event): void {
  const rt = activeSocial
  const btn = ev.currentTarget as HTMLButtonElement | null
  const memberId = btn?.dataset.followBtn
  if (!rt || !btn || !memberId) {
    return
  }
  const nextFollowing = !btn.classList.contains(asideCss.following)
  rt.state.follows[memberId] = nextFollowing
  saveState(rt.state)
  applyFollowState(rt.root, memberId, nextFollowing, rt.members)
  if (rt.openProfileId === memberId && rt.profFollowers) {
    const m = rt.members.get(memberId)
    if (m) {
      rt.profFollowers.textContent = String(
        m.followers + (nextFollowing ? 1 : 0)
      )
    }
  }
  rt.applyFilters()
  showToast(nextFollowing ? 'Following member' : 'Unfollowed member')
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openProfile(ev: Event): void {
  parentOpenProfile(ev)
}
