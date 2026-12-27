function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function updateCount(el: Element, attr: string, delta: number): void {
  const countEl = el.querySelector(`[data-count="${attr}"]`)

  if (!countEl?.textContent) {
    return
  }

  const next = Math.max(0, Number.parseInt(countEl.textContent, 10) + delta)
  countEl.textContent = String(next)
}

export function handleFeed(ev: Event): void {
  const target = ev.target

  if (!(target instanceof Element)) {
    return
  }

  const themeBtn = target.closest<HTMLButtonElement>('[data-theme-switch]')

  if (themeBtn?.dataset.themeSwitch) {
    document.documentElement.dataset.theme = themeBtn.dataset.themeSwitch
    showToast(`Theme switched to ${themeBtn.dataset.themeSwitch}`)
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

  const pollOpt = target.closest<HTMLButtonElement>('[data-poll-opt]')

  if (pollOpt) {
    const poll = pollOpt.closest<HTMLElement>('[data-poll]')

    if (poll && poll.dataset.hasVote !== 'true') {
      poll.dataset.hasVote = 'true'
      const base = Number.parseInt(pollOpt.dataset.baseVotes ?? '0', 10)
      pollOpt.dataset.baseVotes = String(base + 1)
      pollOpt.dataset.selected = 'true'
      const opts = Array.from(poll.querySelectorAll<HTMLButtonElement>('[data-poll-opt]'))
      const total = opts.reduce(
        (sum, opt) => sum + Number.parseInt(opt.dataset.baseVotes ?? '0', 10),
        0
      )
      const totalEl = poll.querySelector('[data-poll-total]')

      if (totalEl) {
        totalEl.textContent = String(total)
      }

      for (const opt of opts) {
        const votes = Number.parseInt(opt.dataset.baseVotes ?? '0', 10)
        const pct = total > 0 ? Math.round((votes / total) * 100) : 0
        opt.style.setProperty('--poll-pct', `${pct}%`)
        const pctEl = opt.querySelector('[data-poll-pct]')

        if (pctEl) {
          pctEl.textContent = `${pct}%`
        }
      }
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

    if (img instanceof HTMLImageElement) {
      img.src = lbBtn.dataset.src ?? ''
      img.alt = lbBtn.dataset.alt ?? ''
    }

    if (author) author.textContent = lbBtn.dataset.author ?? ''
    if (meta) meta.textContent = lbBtn.dataset.meta ?? ''
    if (cap) cap.textContent = lbBtn.dataset.caption ?? ''
    if (alt) alt.textContent = lbBtn.dataset.alt ?? ''

    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal()
    }

    return
  }

  const altBtn = target.closest<HTMLButtonElement>('[data-alt-open]')

  if (altBtn) {
    const pop = document.getElementById('soc-alt-popover')
    const text = document.getElementById('soc-alt-pop-text')

    if (text) text.textContent = altBtn.dataset.altText ?? ''
    if (pop) pop.hidden = false
    return
  }

  const actBtn = target.closest<HTMLButtonElement>('[data-action]')

  if (!actBtn) {
    return
  }

  const action = actBtn.dataset.action
  const post = actBtn.closest<HTMLElement>('[data-soc-post]')

  if (action === 'like') {
    const next = actBtn.dataset.liked !== 'true'
    actBtn.dataset.liked = String(next)
    actBtn.setAttribute('aria-pressed', String(next))
    updateCount(actBtn, 'like', next ? 1 : -1)
    return
  }

  if (action === 'save') {
    const next = actBtn.dataset.saved !== 'true'
    actBtn.dataset.saved = String(next)
    actBtn.setAttribute('aria-pressed', String(next))
    if (post) post.dataset.saved = String(next)
    showToast(next ? 'Note bookmarked' : 'Bookmark removed')
    return
  }

  if (action === 'reply-toggle' && post) {
    const drawer = post.querySelector<HTMLElement>('[data-replies-drawer]')
    const open = actBtn.getAttribute('aria-expanded') !== 'true'
    actBtn.setAttribute('aria-expanded', String(open))
    if (drawer) drawer.hidden = !open
    return
  }

  if (action === 'repost-menu' && post) {
    const pop = post.querySelector<HTMLElement>('[data-repost-popover]')
    const open = actBtn.getAttribute('aria-expanded') !== 'true'
    actBtn.setAttribute('aria-expanded', String(open))
    if (pop) pop.hidden = !open
    return
  }

  if (action === 'repost-toggle' && post) {
    const trigger = post.querySelector<HTMLButtonElement>('[data-action="repost-menu"]')
    const pop = post.querySelector<HTMLElement>('[data-repost-popover]')
    const label = actBtn.querySelector('[data-repost-label]')

    if (trigger) {
      const next = trigger.dataset.reposted !== 'true'
      trigger.dataset.reposted = String(next)
      trigger.setAttribute('aria-expanded', 'false')
      updateCount(trigger, 'repost', next ? 1 : -1)
      if (label) label.textContent = next ? 'Undo repost' : 'Repost'
    }

    if (pop) pop.hidden = true
    return
  }

  if (action === 'share' && post) {
    const url = `${window.location.origin}/social/post/${encodeURIComponent(post.dataset.postId ?? '')}`
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).catch(() => {})
    }
    showToast('Post link copied')
    return
  }

  if (action === 'quote-open') {
    const dialog = document.getElementById('soc-compose-dialog')
    const draft = document.getElementById('soc-quote-draft')
    const text = document.getElementById('soc-qd-text')
    const time = document.getElementById('soc-qd-time')

    if (text) text.textContent = actBtn.dataset.quoteText ?? ''
    if (time) time.textContent = actBtn.dataset.quoteTime ?? ''
    if (draft) draft.hidden = false
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal()
    }
  }
}

export function submitFeedForm(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '[data-reply-form]'
  )

  if (!form) {
    return
  }

  ev.preventDefault()
  const input = form.querySelector<HTMLInputElement>('input[type="text"]')
  const value = input?.value.trim() ?? ''

  if (!value) {
    return
  }

  const list = form
    .closest('[data-replies-drawer]')
    ?.querySelector<HTMLElement>('[data-reply-list]')

  if (list) {
    const row = document.createElement('div')
    const body = document.createElement('div')
    const meta = document.createElement('div')
    const strong = document.createElement('strong')
    strong.textContent = 'You · Just now'
    const p = document.createElement('p')
    p.textContent = value
    meta.appendChild(strong)
    body.append(meta, p)
    row.appendChild(body)
    list.appendChild(row)
  }

  const post = form.closest('[data-soc-post]')

  if (post) {
    updateCount(post, 'reply', 1)
  }

  if (input) {
    input.value = ''
  }

  showToast('Reply posted')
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

  if (grid) grid.hidden = mode !== 'grid'
  if (feed) feed.hidden = mode === 'grid'
}

export function showNewArrivals(): void {
  for (const el of document.querySelectorAll<HTMLElement>('[data-arrival="true"]')) {
    el.hidden = false
  }

  const pill = document.getElementById('soc-arrival-pill')
  if (pill) pill.hidden = true
}
