import {
  activeSocial,
  buildUserPostNode,
  saveState,
  showToast
} from '../browser.ts'

import type { StoredPost } from '../browser.ts'

export function openComposer(ev: Event): void {
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.openComposer
  activeSocial?.openComposerModal(mode || undefined)
}

export function handleAcList(ev: Event): void {
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-ac-value]'
  )
  if (activeSocial && btn?.dataset.acValue) {
    activeSocial.applyAcValue(btn.dataset.acValue)
  }
}

export function updateInlineComposer(): void {
  const rt = activeSocial
  if (rt) {
    rt.updateInlineUI()
    rt.renderAc()
  }
}

export function handleInlineKeydown(ev: Event): void {
  const rt = activeSocial
  const event = ev as KeyboardEvent
  if (!rt) {
    return
  }
  if (rt.acState && rt.inlineAc && !rt.inlineAc.hidden) {
    const items = Array.from(
      rt.inlineAc.querySelectorAll<HTMLButtonElement>('[data-ac-value]')
    )
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      rt.acState.index = (rt.acState.index + 1) % items.length
      for (let i = 0; i < items.length; i += 1) {
        items[i].setAttribute('aria-selected', i === rt.acState.index ? 'true' : 'false')
      }
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      rt.acState.index = (rt.acState.index - 1 + items.length) % items.length
      for (let i = 0; i < items.length; i += 1) {
        items[i].setAttribute('aria-selected', i === rt.acState.index ? 'true' : 'false')
      }
      return
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault()
      const picked = rt.acState.options[rt.acState.index]
      if (picked) {
        rt.applyAcValue(picked.value)
      }
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      rt.hideAc()
      return
    }
  }
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    rt.inlineForm?.requestSubmit()
  }
}

export function submitInlinePost(ev: Event): void {
  const rt = activeSocial
  ev.preventDefault()
  if (!rt?.inlineInput || !rt.feedEl) {
    return
  }
  const text = rt.inlineInput.value.trim()
  if (!text) {
    return
  }
  const newPost: StoredPost = {
    id: `p-user-${Date.now()}`,
    text,
    time: 'Just now'
  }
  rt.state.posts.unshift(newPost)
  saveState(rt.state)
  const node = buildUserPostNode(newPost, rt.members)
  rt.feedEl.prepend(node)
  rt.inlineInput.value = ''
  rt.hideAc()
  rt.updateInlineUI()
  rt.resetAllFilters()
  showToast('Note published')
}
