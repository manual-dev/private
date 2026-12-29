import { showShellToast } from '../../Shell/browser.ts'

export function handleFeed(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code]')

  if (copyBtn) {
    const code =
      copyBtn.closest('div')?.parentElement?.querySelector('code')?.textContent ??
      ''

    if (code && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).catch(() => {})
    }

    const label = copyBtn.querySelector('[data-copy-label]')

    if (label) {
      label.textContent = 'Copied'
      setTimeout(() => {
        label.textContent = 'Copy'
      }, 1500)
    }

    return
  }

  const lbBtn = target.closest<HTMLButtonElement>('[data-lightbox-open]')

  if (lbBtn) {
    const dialog = document.getElementById('soc-lightbox')
    const img = document.getElementById('soc-lb-img')
    const author = document.getElementById('soc-lb-author')
    const meta = document.getElementById('soc-lb-meta')
    const cap = document.getElementById('soc-lb-caption')
    const alt = document.getElementById('soc-lb-alt')
    const counter = document.getElementById('soc-lb-counter')
    const prevBtn = document.getElementById('soc-lb-prev')
    const nextBtn = document.getElementById('soc-lb-next')

    const postId = lbBtn.dataset.postId ?? ''
    const idx = Number.parseInt(lbBtn.dataset.photoIndex ?? '0', 10) || 0
    const siblings = postId
      ? document.querySelectorAll(
          `[data-lightbox-open][data-post-id="${CSS.escape(postId)}"]`
        ).length
      : 1

    if (img instanceof HTMLImageElement) {
      img.src = lbBtn.dataset.src ?? ''
      img.alt = lbBtn.dataset.alt ?? ''
    }

    if (author) {
      author.textContent = lbBtn.dataset.author ?? ''
    }
    if (meta) {
      meta.textContent = lbBtn.dataset.meta ?? ''
    }
    if (cap) {
      cap.textContent = lbBtn.dataset.caption ?? ''
    }
    if (alt) {
      alt.textContent = lbBtn.dataset.alt ?? ''
    }
    if (counter) {
      counter.textContent = siblings > 1 ? `${idx + 1} / ${siblings}` : ''
    }
    if (prevBtn) {
      prevBtn.hidden = siblings < 2
    }
    if (nextBtn) {
      nextBtn.hidden = siblings < 2
    }

    if (dialog instanceof HTMLDialogElement) {
      dialog.dataset.postId = postId
      dialog.dataset.photoIndex = String(idx)
      if (!dialog.open) {
        dialog.showModal()
      }
    }

    return
  }

  const altBtn = target.closest<HTMLButtonElement>('[data-alt-open]')

  if (altBtn) {
    const pop = document.getElementById('soc-alt-popover')
    const text = document.getElementById('soc-alt-pop-text')

    if (text) {
      text.textContent = altBtn.dataset.altText ?? ''
    }
    if (pop) {
      pop.hidden = false
    }
    return
  }

  const actBtn = target.closest<HTMLButtonElement>('[data-action]')

  if (!actBtn) {
    return
  }

  const action = actBtn.dataset.action
  const post = actBtn.closest<HTMLElement>('[data-soc-post]')

  if (action === 'reply-toggle' && post) {
    const drawer = post.querySelector<HTMLElement>('[data-replies-drawer]')
    const open = actBtn.getAttribute('aria-expanded') !== 'true'
    actBtn.setAttribute('aria-expanded', String(open))
    if (drawer) {
      drawer.hidden = !open
    }
    return
  }

  if (action === 'share' && post) {
    const url = `${window.location.origin}/social/post/${encodeURIComponent(post.dataset.postId ?? '')}`
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).catch(() => {})
    }
    showShellToast('Post link copied')
  }
}

export function selectMediaView(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  const mode = btn?.dataset.mediaView === 'grid' ? 'grid' : 'stream'

  for (const el of document.querySelectorAll<HTMLButtonElement>('[data-media-view]')) {
    const active = el.dataset.mediaView === mode
    el.dataset.active = String(active)
    el.setAttribute('aria-pressed', String(active))
  }

  const grid = document.getElementById('soc-media-grid')
  const feed = document.getElementById('soc-feed')

  if (grid) {
    grid.hidden = mode !== 'grid'
  }
  if (feed) {
    feed.hidden = mode === 'grid'
  }
}
