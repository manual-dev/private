import {
  activeRsvp,
  el,
  findEvent,
  getEvents,
  handleClick as handleEventsClick,
  renderAll,
  renderInspector,
  renderSidebarState,
  savePersisted,
  showToast
} from '../browser.ts'

export function handleClick(ev: Event): void {
  handleEventsClick(ev)
}

export function closeDrawers(): void {
  window.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openLightbox(ev: Event): void {
  const cur = getEvents()
  const lbBtn = ev.currentTarget as HTMLElement | null
  if (!cur || !lbBtn) {
    return
  }
  const lb = el(cur.root, 'ev-lightbox')
  const img = el<HTMLImageElement>(cur.root, 'ev-lb-img')
  const cap = el(cur.root, 'ev-lb-cap')
  if (lb && img) {
    img.src = lbBtn.dataset.lightboxSrc ?? ''
    img.alt = lbBtn.dataset.lightboxCap ?? ''
    if (cap) {
      cap.textContent = lbBtn.dataset.lightboxCap ?? ''
    }
    lb.hidden = false
  }
}

export function selectAsideTab(ev: Event): void {
  const cur = getEvents()
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!cur || !btn) {
    return
  }
  cur.state.asideTab =
    btn.dataset.asideTab === 'going' ? 'going' : 'event'
  renderInspector(cur.root, cur.state)
  renderSidebarState(cur.root, cur.state)
}

export function handleChange(ev: Event): void {
  const cur = getEvents()
  const target = ev.target as HTMLInputElement | null
  if (!cur || !target) {return}
  if (target.id === 'ev-rsvp-showcard') {
    const rsvp = activeRsvp(cur.state, cur.state.activeEventId)
    cur.state.rsvps[cur.state.activeEventId] = {
      ...rsvp,
      showCard: target.checked
    }
    savePersisted(cur.state)
  } else if (target.id === 'ev-rsvp-plusone') {
    const rsvp = activeRsvp(cur.state, cur.state.activeEventId)
    cur.state.rsvps[cur.state.activeEventId] = {
      ...rsvp,
      plusOne: target.checked ? 1 : 0
    }
    savePersisted(cur.state)
    renderAll(cur.root, cur.state)
  }
}

export function handleInput(ev: Event): void {
  const cur = getEvents()
  const target = ev.target as HTMLTextAreaElement | null
  if (!cur || target?.id !== 'ev-rsvp-note') {return}
  const rsvp = activeRsvp(cur.state, cur.state.activeEventId)
  cur.state.rsvps[cur.state.activeEventId] = {
    ...rsvp,
    note: target.value
  }
  savePersisted(cur.state)
}

export function handleSubmit(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '#ev-qa-form'
  )
  if (!form) {
    return
  }
  ev.preventDefault()
  const cur = getEvents()
  if (!cur) {
    return
  }
  const { root, state } = cur
  const input = el<HTMLTextAreaElement>(root, 'ev-qa-input')
  const anonChk = el<HTMLInputElement>(root, 'ev-qa-anon')
  const text = input?.value.trim() ?? ''
  const item = findEvent(state, state.activeEventId)
  if (!text || !item) {
    return
  }
  const anon = anonChk?.checked ?? state.prefs.anonQa
  item.qa.push({
    id: `q-${Date.now()}`,
    by: anon ? 'Anonymous attendee' : 'You',
    text,
    votes: 1,
    anon,
    createdAt: new Date().toISOString()
  })
  state.qaOverrides[item.id] = item.qa.slice()
  savePersisted(state)
  showToast(root, state, 'Question posted')
  renderInspector(root, state)
}
