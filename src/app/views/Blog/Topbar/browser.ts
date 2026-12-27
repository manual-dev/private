import {
  backToIndex,
  copyCurrentPostLink,
  getActivePost,
  getBlogRt,
  renderIndex,
  saveState,
  showToast,
  syncUrl,
  syncView
} from '../browser.ts'
import { openComposer } from '../Composer/browser.ts'
import type { BlogFilter } from '../data.ts'

export function toggleCurrentSave(): void {
  const rt = getBlogRt()
  const post = rt ? getActivePost(rt) : null

  if (!rt || !post) {
    return
  }

  post.saved = !post.saved
  saveState(rt.state)
  syncView(rt)
  showToast(rt, post.saved ? 'Post bookmarked' : 'Bookmark removed')
}

export function copyPostLink(): void {
  const rt = getBlogRt()

  if (rt) {
    copyCurrentPostLink(rt)
  }
}

export function deleteCurrentPost(): void {
  const rt = getBlogRt()
  const post = rt ? getActivePost(rt) : null

  if (rt && post?.userCreated) {
    rt.state.posts = rt.state.posts.filter((p) => p.id !== post.id)
    saveState(rt.state)
    backToIndex(rt)
    showToast(rt, 'Post deleted')
  }
}

export function showIndex(): void {
  const rt = getBlogRt()

  if (rt) {
    backToIndex(rt)
  }
}

export function selectFilter(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const filter = btn?.dataset.filter

  if (!rt || !filter) {
    return
  }

  rt.filter = filter as BlogFilter
  rt.view = 'index'
  rt.activePostId = null
  syncUrl(null)
  syncView(rt)
}

export function showComposer(): void {
  openComposer()
}

export function searchPosts(ev: Event): void {
  const rt = getBlogRt()
  const input = ev.currentTarget as HTMLInputElement | null

  if (rt && input) {
    rt.query = input.value
    renderIndex(rt)
  }
}

export function toggleAside(): void {
  document.dispatchEvent(new CustomEvent('window:toggle-aside'))
}
