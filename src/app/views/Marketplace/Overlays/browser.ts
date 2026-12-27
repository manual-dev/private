import {
  activeMarket,
  el,
  handleClick as parentHandleClick,
  mergeListings,
  renderAll,
  renderBagDrawer,
  renderPalette,
  savePersisted,
  showToast,
  syncFormMode
} from '../browser.ts'
import { LISTING_IMAGES, SAFE_PICKUP_SPOTS } from '../data.ts'
import type {
  ConditionGrade,
  FulfillmentType,
  Listing,
  ListingCategory,
  ListingMode
} from '../data.ts'
import * as overlaysCss from './style.css'

export function handleClick(ev: Event): void {
  parentHandleClick(ev)
}

export function clearCompare(): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  state.compareIds = []
  const m = el(root, 'mk-compare-modal')
  if (m) m.hidden = true
  renderAll(root, state, false)
}

export function dismissModal(ev: Event): void {
  const target = ev.target as HTMLElement | null
  if (
    target &&
    (target.classList.contains(overlaysCss.modalScrim) ||
      target.classList.contains(overlaysCss.drawerScrim) ||
      target.classList.contains(overlaysCss.paletteScrim))
  ) {
    target.hidden = true
  }
}

export function closeModal(ev: Event): void {
  if (!activeMarket) return
  const btn = ev.currentTarget as HTMLElement | null
  const m = el(activeMarket.root, btn?.dataset.closeModal ?? '')
  if (m) m.hidden = true
}

export function selectFormMode(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.formMode = (btn?.dataset.fMode as ListingMode) ?? 'sale'
  syncFormMode(root, state)
}

export function filterPalette(): void {
  if (!activeMarket) return
  activeMarket.state.palIdx = 0
  renderPalette(activeMarket.root, activeMarket.state)
}

export function submitListing(ev: Event): void {
  if (!activeMarket) return
  const { root, state, baseListings } = activeMarket
  ev.preventDefault()
  const title =
    el<HTMLInputElement>(root, 'mk-f-title')?.value.trim() ?? ''
  const flaws =
    el<HTMLInputElement>(root, 'mk-f-flaws')?.value.trim() ?? ''
  if (!title || !flaws) return
  const category =
    (el<HTMLSelectElement>(root, 'mk-f-category')
      ?.value as ListingCategory) ?? 'keyboards'
  const priceUsd =
    state.formMode === 'free' || state.formMode === 'trade'
      ? 0
      : Math.max(
          0,
          Number(el<HTMLInputElement>(root, 'mk-f-price')?.value ?? 0)
        )
  const condition =
    (el<HTMLSelectElement>(root, 'mk-f-condition')
      ?.value as ConditionGrade) ?? 'good'
  const city =
    state.formMode === 'digital'
      ? undefined
      : (el<HTMLSelectElement>(root, 'mk-f-city')?.value ?? 'Tbilisi')
  const fulRaw =
    el<HTMLSelectElement>(root, 'mk-f-fulfill')?.value ?? 'both'
  const fulfillment: FulfillmentType[] =
    state.formMode === 'digital' || fulRaw === 'digital'
      ? ['digital']
      : fulRaw === 'both'
        ? ['pickup', 'shipping']
        : [fulRaw as FulfillmentType]
  const includedRaw =
    el<HTMLInputElement>(root, 'mk-f-included')?.value ?? ''
  const included = includedRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const tradeFor =
    el<HTMLInputElement>(root, 'mk-f-trade')?.value.trim() || undefined
  const description =
    el<HTMLTextAreaElement>(root, 'mk-f-desc')?.value.trim() ||
    'Listed directly by a community member.'
  const obo = Boolean(el<HTMLInputElement>(root, 'mk-f-obo')?.checked)

  const id = state.editingId || `mk-custom-${Date.now()}`
  const existing = state.customListings.find((l) => l.id === id)
  const imgMap: Record<ListingCategory, string> = {
    keyboards: LISTING_IMAGES.keyboard,
    audio: LISTING_IMAGES.headphones,
    cameras: LISTING_IMAGES.camera,
    displays: LISTING_IMAGES.monitor,
    desk: LISTING_IMAGES.lamp,
    print: LISTING_IMAGES.zine,
    software: LISTING_IMAGES.type
  }
  const record: Listing = {
    id,
    title,
    mode: state.formMode,
    category,
    priceUsd,
    obo: state.formMode === 'sale' ? obo : false,
    condition: state.formMode === 'digital' ? 'drm-free' : condition,
    fulfillment,
    city,
    pickupSpot: city ? SAFE_PICKUP_SPOTS[city] : undefined,
    sellerId: 'nina',
    postedAt: existing?.postedAt ?? new Date().toISOString(),
    flaws,
    included: included.length ? included : ['As pictured'],
    provenance: 'Community member listing posted on Tempo.',
    tradeFor,
    images: existing?.images ?? [imgMap[category]],
    description,
    qa: existing?.qa ?? [],
    custom: true
  }

  if (state.editingId) {
    state.customListings = state.customListings.map((l) =>
      l.id === id ? record : l
    )
  } else {
    state.customListings.unshift(record)
  }
  state.listings = mergeListings(
    baseListings,
    state.customListings,
    state.qaOverrides
  )
  state.view = record.mode === 'iso' ? 'iso' : 'grid'
  state.detailId = id
  savePersisted(state)
  const m = el(root, 'mk-post-modal')
  if (m) m.hidden = true
  showToast(
    root,
    state,
    state.editingId ? 'Listing updated' : 'Listing published'
  )
  renderAll(root, state)
}

export function submitOffer(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  ev.preventDefault()
  const text =
    el<HTMLTextAreaElement>(root, 'mk-offer-note')?.value.trim() ?? ''
  const amtRaw = Number(
    el<HTMLInputElement>(root, 'mk-offer-amount')?.value ?? 0
  )
  if (!text || !state.offerTargetId) return
  state.offers.push({
    id: `off-${Date.now()}`,
    listingId: state.offerTargetId,
    kind: state.offerKind,
    amountUsd:
      state.offerKind === 'offer' || state.offerKind === 'iso-reply'
        ? amtRaw > 0
          ? amtRaw
          : undefined
        : undefined,
    text,
    createdAt: new Date().toISOString()
  })
  savePersisted(state)
  const m = el(root, 'mk-offer-modal')
  if (m) m.hidden = true
  showToast(root, state, 'Sent to member')
  renderAll(root, state, false)
}

export function handleChange(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const target = ev.target as HTMLSelectElement | null
  if (target?.dataset.bagFulfill) {
    const id = target.dataset.bagFulfill
    state.bag = state.bag.map((b) =>
      b.listingId === id
        ? { ...b, fulfillment: target.value as FulfillmentType }
        : b
    )
    savePersisted(state)
    renderBagDrawer(root, state)
  }
}
