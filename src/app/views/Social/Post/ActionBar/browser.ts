import { showShellToast } from '../../../Shell/browser.ts'

export function toggleRepliesDrawer(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const post = btn.closest<HTMLElement>('[data-soc-post]')
  if (!post) {
    return
  }
  const drawer = post.querySelector<HTMLElement>(
    '[data-replies-drawer]'
  )
  const open = btn.getAttribute('aria-expanded') !== 'true'
  btn.setAttribute('aria-expanded', String(open))
  if (drawer) {
    drawer.hidden = !open
  }
}

export function sharePostLink(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const post = btn.closest<HTMLElement>('[data-soc-post]')
  if (!post) {
    return
  }
  const url = `${window.location.origin}/social/post/${encodeURIComponent(post.dataset.postId ?? '')}`
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(url).catch(() => {})
  }
  showShellToast('Post link copied')
}
