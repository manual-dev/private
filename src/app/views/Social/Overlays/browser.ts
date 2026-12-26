import {
  activeSocial,
  buildUserPostNode,
  saveState,
  showToast
} from '../browser.ts'
import type {
  StoredPhoto,
  StoredPoll,
  StoredPost
} from '../browser.ts'

export function handleDrafts(ev: Event): void {
  const rt = activeSocial
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-remove-draft]'
  )
  const idx = btn?.dataset.removeDraft
  if (!rt || idx === undefined) {
    return
  }
  rt.modalDrafts.splice(Number(idx), 1)
  rt.renderModalDrafts()
}

export function updateDrafts(ev: Event): void {
  const rt = activeSocial
  const target = (ev.target as Element | null)?.closest<HTMLTextAreaElement>(
    '[data-draft-index]'
  )
  if (!rt || !target?.dataset.draftIndex) {
    return
  }
  rt.modalDrafts[Number(target.dataset.draftIndex)] = target.value
  rt.updateModalSubmit()
}

export function closeComposeModal(): void {
  activeSocial?.composeDialog?.close()
}

export function dismissComposeDialog(ev: Event): void {
  if (activeSocial && ev.target === ev.currentTarget) {
    activeSocial.composeDialog?.close()
  }
}

export function addThreadNote(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.modalDrafts.push('')
  rt.renderModalDrafts()
  const all = rt.threadDraftsEl?.querySelectorAll<HTMLTextAreaElement>('textarea')
  all?.[all.length - 1]?.focus()
}

export function removeQuoteDraft(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.modalQuote = null
  if (rt.quoteDraft) {
    rt.quoteDraft.hidden = true
  }
  rt.renderModalDrafts()
}

export function togglePhotoPanel(): void {
  const rt = activeSocial
  if (rt?.photoDrawer) {
    rt.photoDrawer.hidden = !rt.photoDrawer.hidden
  }
}

export function togglePollPanel(): void {
  const rt = activeSocial
  if (!rt?.pollBuilder) {
    return
  }
  rt.modalPollOpen = !rt.modalPollOpen
  rt.pollBuilder.hidden = !rt.modalPollOpen
  rt.updateModalSubmit()
}

export function removePoll(): void {
  const rt = activeSocial
  if (!rt?.pollBuilder) {
    return
  }
  rt.modalPollOpen = false
  rt.pollBuilder.hidden = true
  rt.updateModalSubmit()
}

export function updatePollBuilder(): void {
  activeSocial?.updateModalSubmit()
}

export function addPresetPhoto(ev: Event): void {
  const rt = activeSocial
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !btn || !rt.photoDraft || !rt.pdImg) {
    return
  }
  rt.modalPhoto = {
    src: btn.dataset.modalPresetSrc ?? '',
    alt: btn.dataset.modalPresetAlt ?? '',
    caption: btn.dataset.modalPresetCaption ?? ''
  }
  rt.pdImg.src = rt.modalPhoto.src
  rt.pdImg.alt = rt.modalPhoto.alt
  if (rt.pdAlt) {
    rt.pdAlt.value = rt.modalPhoto.alt
  }
  rt.photoDraft.hidden = false
  if (rt.photoDrawer) {
    rt.photoDrawer.hidden = true
  }
  rt.updateModalSubmit()
}

export function addPhotoUrl(): void {
  const rt = activeSocial
  if (!rt?.photoUrlInput || !rt.photoDraft || !rt.pdImg) {
    return
  }
  const url = rt.photoUrlInput.value.trim()
  if (url.startsWith('https://') || url.startsWith('http://')) {
    rt.modalPhoto = { src: url, alt: '', caption: '' }
    rt.pdImg.src = url
    rt.pdImg.alt = ''
    if (rt.pdAlt) {
      rt.pdAlt.value = ''
    }
    rt.photoUrlInput.value = ''
    rt.photoDraft.hidden = false
    if (rt.photoDrawer) {
      rt.photoDrawer.hidden = true
    }
    rt.updateModalSubmit()
  }
}

export function removeDraftPhoto(): void {
  const rt = activeSocial
  if (!rt?.photoDraft) {
    return
  }
  rt.modalPhoto = null
  rt.photoDraft.hidden = true
  rt.updateModalSubmit()
}

export function closeAltPopover(): void {
  if (activeSocial?.altPop) {
    activeSocial.altPop.hidden = true
  }
}

export function closeLightbox(): void {
  activeSocial?.lightbox?.close()
}

export function dismissLightbox(ev: Event): void {
  if (activeSocial && ev.target === ev.currentTarget) {
    activeSocial.lightbox?.close()
  }
}

export function prevLightboxSlide(): void {
  const rt = activeSocial
  if (rt && rt.lightboxItems.length > 1) {
    rt.lightboxIndex =
      (rt.lightboxIndex - 1 + rt.lightboxItems.length) % rt.lightboxItems.length
    rt.renderLightbox()
  }
}

export function nextLightboxSlide(): void {
  const rt = activeSocial
  if (rt && rt.lightboxItems.length > 1) {
    rt.lightboxIndex = (rt.lightboxIndex + 1) % rt.lightboxItems.length
    rt.renderLightbox()
  }
}

export function submitModalPost(ev: Event): void {
  const rt = activeSocial
  ev.preventDefault()
  if (!rt?.feedEl) {
    return
  }
  const cleanDrafts = rt.modalDrafts
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
  const primary = cleanDrafts[0] ?? ''
  const rest = cleanDrafts.slice(1)

  let poll: StoredPoll | undefined
  if (rt.modalPollOpen && rt.pollQInput?.value.trim()) {
    const optionLabels = Array.from(
      rt.root.querySelectorAll<HTMLInputElement>('[data-pb-opt]')
    )
      .map((i) => i.value.trim())
      .filter(Boolean)
    if (optionLabels.length >= 2) {
      poll = {
        question: rt.pollQInput.value.trim(),
        options: optionLabels.map((label, idx) => ({
          id: `opt-${idx}`,
          label,
          votes: 0
        }))
      }
    }
  }

  if (!primary && !rt.modalPhoto && !poll && !rt.modalQuote) {
    return
  }

  const photo: StoredPhoto | undefined = rt.modalPhoto
    ? {
        src: rt.modalPhoto.src,
        caption: rt.modalPhoto.caption,
        alt: rt.pdAlt?.value.trim() || rt.modalPhoto.alt
      }
    : undefined

  const newPost: StoredPost = {
    id: `p-user-${Date.now()}`,
    text: primary,
    threadTexts: rest.length > 0 ? rest : undefined,
    time: 'Just now',
    photo,
    poll,
    quote: rt.modalQuote ?? undefined
  }

  rt.state.posts.unshift(newPost)
  saveState(rt.state)
  const node = buildUserPostNode(newPost, rt.members)
  rt.feedEl.prepend(node)
  rt.composeDialog?.close()
  rt.resetAllFilters()
  showToast(rest.length > 0 ? 'Thread published' : 'Note published')
}
