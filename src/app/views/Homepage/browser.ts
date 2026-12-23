const SAVED_KEY = 'tempo_home_saved_v1'
const DONE_KEY = 'tempo_home_done_v1'
const RSVP_KEY = 'tempo_home_rsvp_v1'

function loadArray(key: string, fallback: string[]): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')
    if (Array.isArray(raw)) return new Set(raw)
  } catch {}
  return new Set(fallback)
}

function saveArray(key: string, set: Set<string>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
  } catch {}
}

function toast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function updateGreeting(): void {
  const greetEl = document.getElementById('home-greeting')
  const dateEl = document.getElementById('home-date')
  const now = new Date()
  if (greetEl) {
    const h = now.getHours()
    const salutation =
      h < 12
        ? 'Good morning'
        : h < 18
          ? 'Good afternoon'
          : 'Good evening'
    greetEl.textContent = `${salutation}, Nina`
  }
  if (dateEl) {
    dateEl.textContent = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(now)
  }
}

export function initHome(): void {
  const pulseList = document.getElementById('home-pulse-list')
  if (!pulseList || pulseList.dataset.homeWired === 'true') return
  pulseList.dataset.homeWired = 'true'

  const tabsWrap = document.getElementById('home-tabs')
  const glider = document.getElementById('home-tab-glider')
  const filterInput = document.getElementById(
    'home-filter-input'
  ) as HTMLInputElement | null
  const pulseCount = document.getElementById('home-pulse-count')
  const pulseEmpty = document.getElementById('home-pulse-empty')
  const rsvpBtn = document.getElementById('home-rsvp-btn')

  const catchupPanel = document.getElementById('ha-panel-catchup')
  const savedPanel = document.getElementById('ha-panel-saved')
  const catchupBadge = document.getElementById('home-catchup-badge')
  const savedBadge = document.getElementById('home-saved-badge')
  const catchupEmpty = document.getElementById('home-catchup-empty')
  const savedList = document.getElementById('home-saved-list')
  const memberPop = document.getElementById('home-member-pop')

  let activeFilter = 'all'
  let savedIds = loadArray(SAVED_KEY, ['p-news-1', 'p-journal-1'])
  let doneIds = loadArray(DONE_KEY, [])
  let rsvped = false
  try {
    rsvped = localStorage.getItem(RSVP_KEY) === 'true'
  } catch {}

  const moveGlider = () => {
    if (!tabsWrap || !glider) return
    const active = tabsWrap.querySelector<HTMLButtonElement>(
      '.ht-tab[data-active="true"]'
    )
    if (!active || active.offsetWidth === 0) return
    glider.style.width = `${active.offsetWidth}px`
    glider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
  }

  const applyFilters = () => {
    const q = (filterInput?.value || '').trim().toLowerCase()
    let visible = 0

    pulseList
      .querySelectorAll<HTMLElement>('.pulse-row')
      .forEach((row) => {
        const groupOk =
          activeFilter === 'all' ||
          row.dataset.pulseGroup === activeFilter
        const textOk =
          !q || (row.textContent || '').toLowerCase().includes(q)
        const show = groupOk && textOk
        row.hidden = !show
        if (show) visible++
      })

    if (pulseCount)
      pulseCount.textContent = `${visible} ${visible === 1 ? 'update' : 'updates'}`
    if (pulseEmpty) pulseEmpty.hidden = visible > 0
  }

  const syncSavedUI = () => {
    pulseList
      .querySelectorAll<HTMLButtonElement>('[data-home-save]')
      .forEach((btn) => {
        btn.setAttribute(
          'aria-pressed',
          String(savedIds.has(btn.dataset.homeSave || ''))
        )
      })
    if (savedBadge) savedBadge.textContent = String(savedIds.size)
    if (!savedList) return
    savedList.innerHTML = ''
    const rows = [
      ...pulseList.querySelectorAll<HTMLElement>('.pulse-row')
    ].filter((r) => savedIds.has(r.dataset.pulseId || ''))
    if (!rows.length) {
      const empty = document.createElement('p')
      empty.className = 'ha-empty'
      empty.textContent =
        'Bookmark updates from the stream to keep them here.'
      savedList.appendChild(empty)
      return
    }
    rows.forEach((r) => {
      const id = r.dataset.pulseId || ''
      const card = document.createElement('div')
      card.className = 'saved-mini-row'
      const link = document.createElement('a')
      link.href = r.dataset.pulseHref || '/'
      const title = document.createElement('strong')
      title.textContent = r.dataset.pulseTitle || id
      const meta = document.createElement('span')
      meta.textContent = r.dataset.pulseApp || ''
      link.append(title, meta)
      const del = document.createElement('button')
      del.type = 'button'
      del.textContent = '×'
      del.setAttribute('aria-label', 'Remove bookmark')
      del.addEventListener('click', () => {
        savedIds.delete(id)
        saveArray(SAVED_KEY, savedIds)
        syncSavedUI()
        toast('Removed bookmark')
      })
      card.append(link, del)
      savedList.appendChild(card)
    })
  }

  const syncCatchupUI = () => {
    let remaining = 0
    document
      .querySelectorAll<HTMLElement>('.catchup-item')
      .forEach((el) => {
        const isDone = doneIds.has(el.dataset.catchupId || '')
        el.hidden = isDone
        if (!isDone) remaining++
      })
    if (catchupBadge) {
      catchupBadge.textContent = String(remaining)
      catchupBadge.classList.toggle('is-muted', remaining === 0)
    }
    if (catchupEmpty) catchupEmpty.hidden = remaining > 0
  }

  const syncRsvp = () => {
    if (!rsvpBtn) return
    rsvpBtn.setAttribute('aria-pressed', String(rsvped))
    rsvpBtn.textContent = rsvped ? 'Going ✓' : 'RSVP going'
  }

  const hideMemberPop = () => {
    if (memberPop) memberPop.hidden = true
  }

  tabsWrap?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
      '[data-home-filter]'
    )
    if (!btn) return
    activeFilter = btn.dataset.homeFilter || 'all'
    tabsWrap
      .querySelectorAll<HTMLButtonElement>('[data-home-filter]')
      .forEach((b) => {
        if (b === btn) b.dataset.active = 'true'
        else delete b.dataset.active
      })
    applyFilters()
    requestAnimationFrame(moveGlider)
  })

  filterInput?.addEventListener('input', applyFilters)

  document
    .getElementById('home-brief-btn')
    ?.addEventListener('click', () => {
      document.dispatchEvent(
        new CustomEvent('player:play', { detail: { track: 0 } })
      )
      toast('Playing morning briefing')
    })

  rsvpBtn?.addEventListener('click', () => {
    rsvped = !rsvped
    try {
      localStorage.setItem(RSVP_KEY, String(rsvped))
    } catch {}
    syncRsvp()
    toast(rsvped ? 'RSVP saved — Winter Tape Loops' : 'RSVP cleared')
  })

  document
    .querySelectorAll<HTMLButtonElement>('[data-aside-tab]')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.asideTab
        document
          .querySelectorAll<HTMLButtonElement>('[data-aside-tab]')
          .forEach((b) => {
            if (b === btn) b.dataset.active = 'true'
            else delete b.dataset.active
          })
        if (catchupPanel) catchupPanel.hidden = tab !== 'catchup'
        if (savedPanel) savedPanel.hidden = tab !== 'saved'
      })
    })

  document
    .getElementById('home-clear-catchup')
    ?.addEventListener('click', () => {
      document
        .querySelectorAll<HTMLElement>('.catchup-item')
        .forEach((el) => {
          if (el.dataset.catchupId) doneIds.add(el.dataset.catchupId)
        })
      saveArray(DONE_KEY, doneIds)
      syncCatchupUI()
      toast('All caught up')
    })

  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement

    const playBtn = target.closest<HTMLElement>('[data-home-play]')
    if (playBtn) {
      document.dispatchEvent(
        new CustomEvent('player:play', {
          detail: { track: Number(playBtn.dataset.homePlay) || 0 }
        })
      )
      toast('Playing in dock')
      return
    }

    const saveBtn = target.closest<HTMLElement>('[data-home-save]')
    if (saveBtn?.dataset.homeSave) {
      const id = saveBtn.dataset.homeSave
      if (savedIds.has(id)) {
        savedIds.delete(id)
        toast('Removed bookmark')
      } else {
        savedIds.add(id)
        toast('Saved to reading list')
      }
      saveArray(SAVED_KEY, savedIds)
      syncSavedUI()
      return
    }

    const doneBtn = target.closest<HTMLElement>('[data-done-catchup]')
    if (doneBtn?.dataset.doneCatchup) {
      doneIds.add(doneBtn.dataset.doneCatchup)
      saveArray(DONE_KEY, doneIds)
      syncCatchupUI()
      toast('Marked done')
      return
    }

    const memberBtn = target.closest<HTMLElement>(
      '[data-member-card]'
    )
    if (memberBtn && memberPop) {
      e.stopPropagation()
      try {
        const m = JSON.parse(memberBtn.dataset.memberCard || '{}')
        memberPop.innerHTML = ''
        const top = document.createElement('div')
        top.className = 'hmp-top'
        const img = document.createElement('img')
        img.src = m.avatar || ''
        img.alt = ''
        if (m.illus) img.className = 'is-illus'
        const meta = document.createElement('div')
        const strong = document.createElement('strong')
        strong.textContent = m.name || ''
        const sub = document.createElement('span')
        sub.textContent = `${m.handle || ''} · ${m.role || ''}`
        meta.append(strong, sub)
        top.append(img, meta)
        const p = document.createElement('p')
        p.textContent = m.note || ''
        const foot = document.createElement('div')
        foot.className = 'hmp-foot'
        const tag = document.createElement('span')
        tag.textContent = 'Compact card · opt-out'
        const copy = document.createElement('button')
        copy.type = 'button'
        copy.textContent = 'Copy handle'
        copy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(m.handle || '')
          } catch {}
          toast(`Copied ${m.handle || ''}`)
        })
        foot.append(tag, copy)
        memberPop.append(top, p, foot)
        const r = memberBtn.getBoundingClientRect()
        memberPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 274, r.left - 80))}px`
        memberPop.style.top = `${r.bottom + 8 + 160 > window.innerHeight ? Math.max(12, r.top - 165) : r.bottom + 8}px`
        memberPop.hidden = false
      } catch {}
      return
    }

    if (
      memberPop &&
      !memberPop.hidden &&
      !memberPop.contains(target)
    ) {
      hideMemberPop()
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideMemberPop()
  })

  window.addEventListener('resize', moveGlider, { passive: true })

  updateGreeting()
  syncRsvp()
  syncSavedUI()
  syncCatchupUI()
  requestAnimationFrame(() => requestAnimationFrame(moveGlider))
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome)
} else {
  initHome()
}
