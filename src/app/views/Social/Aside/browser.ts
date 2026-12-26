import * as asideCss from './style.css'
import * as css from '../style.css'
import {
  activeSocial,
  applyFollowState,
  handleFilterTag,
  saveState,
  showToast
} from '../browser.ts'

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
  rt.root.querySelector('#soc-prof-show-posts')?.classList.add(css.active)
  rt.root.querySelector('#soc-prof-clear')?.classList.remove(css.active)
  rt.applyFilters()
}

export function clearProfileFilter(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.activeAuthor = null
  rt.root.querySelector('#soc-prof-show-posts')?.classList.remove(css.active)
  rt.root.querySelector('#soc-prof-clear')?.classList.add(css.active)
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
