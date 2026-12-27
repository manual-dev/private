export function handleClick(ev: Event): void {
  document.dispatchEvent(new CustomEvent('events:click', { detail: ev }))
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openLightbox(ev: Event): void {
  const lbBtn = ev.currentTarget as HTMLElement | null
  if (!lbBtn) return
  document.dispatchEvent(
    new CustomEvent('events:open-lightbox', {
      detail: {
        src: lbBtn.dataset.lightboxSrc ?? '',
        cap: lbBtn.dataset.lightboxCap ?? ''
      }
    })
  )
}

export function selectAsideTab(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!btn) return
  document.dispatchEvent(
    new CustomEvent('events:select-aside-tab', {
      detail: { tab: btn.dataset.asideTab === 'going' ? 'going' : 'event' }
    })
  )
}

export function handleChange(ev: Event): void {
  const target = ev.target as HTMLInputElement | null
  if (!target) return
  if (target.id === 'ev-rsvp-showcard') {
    document.dispatchEvent(
      new CustomEvent('events:rsvp-showcard', {
        detail: { checked: target.checked }
      })
    )
  } else if (target.id === 'ev-rsvp-plusone') {
    document.dispatchEvent(
      new CustomEvent('events:rsvp-plusone', {
        detail: { checked: target.checked }
      })
    )
  }
}

export function handleInput(ev: Event): void {
  const target = ev.target as HTMLTextAreaElement | null
  if (target?.id !== 'ev-rsvp-note') return
  document.dispatchEvent(
    new CustomEvent('events:rsvp-note', { detail: { note: target.value } })
  )
}

export function handleSubmit(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '#ev-qa-form'
  )
  if (!form) return
  ev.preventDefault()
  document.dispatchEvent(new CustomEvent('events:submit-qa'))
}
