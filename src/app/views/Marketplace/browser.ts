import * as catalogCss from './Catalog/style.css'
import {
  CITIES,
  CONDITION_META,
  CURRENCY_META,
  DEFAULT_BAG,
  DEFAULT_SAVED,
  LISTING_IMAGES,
  MODE_META,
  SAFE_PICKUP_SPOTS,
  SEED_LISTINGS,
  SELLERS,
  STORAGE_KEY,
  TODAY_REF_ISO,
  assessPrice,
  computeBagSummary,
  escapeHtml,
  formatListingPrice,
  formatMoney
} from './data.ts'
import * as detailCss from './Detail/style.css'
import * as overlaysCss from './Overlays/style.css'
import { buildMarketHref, listingHref } from './href.ts'
import * as css from './style.css'

import type {
  BagItem,
  ConditionGrade,
  CurrencyCode,
  FulfillmentType,
  Listing,
  ListingCategory,
  ListingMode,
  MarketInitialPayload,
  MarketView,
  OfferRecord,
  QaNote,
  Seller,
  SortMode
} from './data.ts'
import type { MarketQueryState } from './href.ts'

interface PersistedMarket {
  currency?: CurrencyCode
  saved?: string[]
  bag?: BagItem[]
  offers?: OfferRecord[]
  customListings?: Listing[]
  qaOverrides?: Record<string, QaNote[]>
}

interface MarketState {
  activeView: MarketView | 'detail'
  basePath: string
  query: MarketQueryState
  detailId: string
  editingId: string
  formMode: ListingMode
  offerKind: OfferRecord['kind']
  offerTargetId: string
  palIdx: number
  sellers: Record<string, Seller>
  listings: Listing[]
  customListings: Listing[]
  qaOverrides: Record<string, QaNote[]>
  savedIds: Set<string>
  compareIds: string[]
  bag: BagItem[]
  offers: OfferRecord[]
  toastTimer: ReturnType<typeof setTimeout> | null
}

interface CommandItem {
  label: string
  meta: string
  run: () => void
}

interface MarketRuntime {
  root: HTMLElement
  state: MarketState
  baseListings: Listing[]
}

type MarketRoot = HTMLElement & { __marketRt?: MarketRuntime }

function ic(name: string, size: number = 14): string {
  return `<svg width='${size}' height='${size}' fill='currentColor' aria-hidden='true'><use href='#ph-${name}' /></svg>`
}

function el<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  id: string
): T | null {
  return root.querySelector<T>(`#${id}`)
}

function secondaryMetaLabel(item: Listing): string {
  if (item.mode === 'digital') {
    return 'Offline edition'
  }

  if (item.mode === 'iso') {
    return item.category
  }

  return CONDITION_META[item.condition].label
}

function navigateTo(url: string): void {
  const nav = (
    window as unknown as {
      navigation?: { navigate?: (href: string) => unknown }
    }
  ).navigation

  if (typeof nav?.navigate === 'function') {
    nav.navigate(url)
    return
  }

  location.href = url
}

function loadPersisted(): PersistedMarket {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {}
    }

    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object'
      ? (parsed as PersistedMarket)
      : {}
  } catch {
    // WHY: localStorage may be blocked in restricted browsing contexts.
    return {}
  }
}

function savePersisted(state: MarketState): void {
  try {
    const payload: PersistedMarket = {
      currency: state.query.currency,
      saved: Array.from(state.savedIds),
      bag: state.bag,
      offers: state.offers,
      customListings: state.customListings,
      qaOverrides: state.qaOverrides
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // WHY: Ignore quota or restricted storage failures during local persistence.
  }
}

function showToast(
  root: HTMLElement,
  state: MarketState,
  msg: string
): void {
  const toast = el(root, 'mk-toast')
  if (!toast) {
    return
  }

  toast.textContent = msg
  toast.hidden = false

  if (state.toastTimer) {
    clearTimeout(state.toastTimer)
  }

  const currentState = state
  currentState.toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 2400)
}

function mergeListings(
  seed: Listing[],
  custom: Listing[],
  qaOverrides: Record<string, QaNote[]>
): Listing[] {
  return [...custom, ...seed]
    .map((item) => {
      const qa = qaOverrides[item.id]
      return qa ? { ...item, qa } : { ...item, qa: item.qa.slice() }
    })
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
}

function findItem(
  state: MarketState,
  id: string
): Listing | undefined {
  return state.listings.find((entry) => entry.id === id)
}

function setsEqual(a: Set<string>, b: string[]): boolean {
  if (a.size !== b.length) {
    return false
  }

  return b.every((item) => a.has(item))
}

function getMarket(): MarketRuntime | null {
  return (
    (document.getElementById('marketplace-root') as MarketRoot | null)
      ?.__marketRt ?? null
  )
}

function renderCardMarkup(item: Listing, state: MarketState): string {
  const assess = assessPrice(item, state.query.currency)
  const href = listingHref(item.id, state.query)
  const saved = state.savedIds.has(item.id)
  const comparing = state.compareIds.includes(item.id)

  return `
    <article class='${catalogCss.card}' data-listing-id='${escapeHtml(item.id)}'>
      <a href='${escapeHtml(href)}' class='${catalogCss.cardMedia}' aria-label='${escapeHtml(item.title)}'>
        <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' loading='lazy' referrerpolicy='no-referrer' />
      </a>
      <div class='${catalogCss.cardBody}'>
        <div class='${catalogCss.cardEyebrow}'>
          <span class='${catalogCss.modeDot}' data-mode='${escapeHtml(item.mode)}'></span>
          <span>${escapeHtml(MODE_META[item.mode].short)}</span>
          <span aria-hidden='true'>·</span>
          <span>${escapeHtml(secondaryMetaLabel(item))}</span>
          ${item.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(item.city)}</span>` : ''}
        </div>
        <h2 class='${catalogCss.cardTitle}'><a href='${escapeHtml(href)}'>${escapeHtml(item.title)}</a></h2>
        <p class='${catalogCss.cardFlaw}'>${escapeHtml(item.flaws)}</p>
        <div class='${catalogCss.cardFoot}'>
          <strong class='${catalogCss.cardPrice}'>${escapeHtml(formatListingPrice(item, state.query.currency))}</strong>
          ${assess.tone === 'good' ? `<span class='${catalogCss.cardVerdict}' data-tone='good'>Below typical</span>` : item.obo ? `<span class='${catalogCss.cardVerdict}'>OBO</span>` : ''}
        </div>
        <div class='${catalogCss.cardActions}'>
          <button type='button' class='${catalogCss.cardAct}' data-active='${saved ? 'true' : 'false'}' data-toggle-save='${escapeHtml(item.id)}'>${ic('bookmark-simple', 12)}<span>${saved ? 'Saved' : 'Save'}</span></button>
          <button type='button' class='${catalogCss.cardAct}' data-active='${comparing ? 'true' : 'false'}' data-toggle-compare='${escapeHtml(item.id)}'>${ic('scales', 12)}<span>${comparing ? 'Added' : 'Compare'}</span></button>
        </div>
      </div>
    </article>
  `
}

function syncCountersAndButtons(
  root: HTMLElement,
  state: MarketState
): void {
  const savedSide = el(root, 'mk-side-saved-count')
  const savedText = String(state.savedIds.size)
  if (savedSide && savedSide.textContent !== savedText) {
    savedSide.textContent = savedText
  }

  const bagText = String(state.bag.length)
  const bagSide = el(root, 'mk-side-bag-count')
  if (bagSide && bagSide.textContent !== bagText) {
    bagSide.textContent = bagText
  }

  const bagBadge = el(root, 'mk-bag-badge')
  if (bagBadge && bagBadge.textContent !== bagText) {
    bagBadge.textContent = bagText
  }

  const cmpBtn = el<HTMLButtonElement>(root, 'mk-open-compare-btn')
  const cmpLbl = el(root, 'mk-compare-label')
  if (cmpBtn && cmpLbl) {
    const label = `Compare (${state.compareIds.length}/3)`
    if (cmpLbl.textContent !== label) {
      cmpLbl.textContent = label
    }

    const shouldDisable = state.compareIds.length < 2
    if (cmpBtn.disabled !== shouldDisable) {
      cmpBtn.disabled = shouldDisable
    }
  }

  root
    .querySelectorAll<HTMLButtonElement>('[data-toggle-save]')
    .forEach((entry) => {
      const btn = entry
      const id = btn.dataset.toggleSave ?? ''
      const active = state.savedIds.has(id)
      const nextAttr = active ? 'true' : 'false'
      if (btn.dataset.active !== nextAttr) {
        btn.dataset.active = nextAttr
        const label = btn.querySelector('span')
        if (label) {
          label.textContent = active ? 'Saved' : 'Save'
        }
      }
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-toggle-compare]')
    .forEach((entry) => {
      const btn = entry
      const id = btn.dataset.toggleCompare ?? ''
      const active = state.compareIds.includes(id)
      const nextAttr = active ? 'true' : 'false'
      if (btn.dataset.active !== nextAttr) {
        btn.dataset.active = nextAttr
        const label = btn.querySelector('span')
        if (label) {
          label.textContent = active
            ? state.activeView === 'detail'
              ? 'Comparing'
              : 'Added'
            : 'Compare'
        }
      }
    })

  root
    .querySelectorAll<HTMLButtonElement>('[data-toggle-bag]')
    .forEach((entry) => {
      const btn = entry
      const id = btn.dataset.toggleBag ?? ''
      const inBag = state.bag.some((bagItem) => bagItem.listingId === id)
      const nextAttr = inBag ? 'true' : 'false'
      if (btn.dataset.active !== nextAttr) {
        btn.dataset.active = nextAttr
        const item = findItem(state, id)
        const label = btn.querySelector('span')
        if (label) {
          label.textContent = inBag
            ? 'In bag'
            : item?.mode === 'free'
              ? 'Claim item'
              : 'Add to bag'
        }
      }
    })
}

function renderSavedOffers(root: HTMLElement, state: MarketState): void {
  const offersHeading = el(root, 'mk-offers-heading')
  const offersBody = el(root, 'mk-offers-body')
  const introStat = el(root, 'mk-intro-stat')

  if (introStat) {
    const nextStat = `${state.savedIds.size} saved · ${state.offers.length} offers`
    if (introStat.textContent !== nextStat) {
      introStat.textContent = nextStat
    }
  }

  if (offersHeading) {
    const nextHeading = `Offers & replies (${state.offers.length})`
    if (offersHeading.textContent !== nextHeading) {
      offersHeading.textContent = nextHeading
    }
  }

  if (!offersBody || state.offers.length === 0) {
    return
  }

  offersBody.innerHTML = `<div class='${detailCss.offersList}'>${state.offers
    .slice()
    .reverse()
    .map((offer) => {
      const target = findItem(state, offer.listingId)
      const href = listingHref(offer.listingId, state.query)
      const amount = offer.amountUsd
        ? ` · ${escapeHtml(formatMoney(offer.amountUsd, state.query.currency))}`
        : ''

      return `
        <a href='${escapeHtml(href)}' class='${detailCss.offerRow}' style='text-decoration:none;color:inherit'>
          <div>
            <strong>${escapeHtml(target?.title ?? 'Listing')}</strong>
            <p>${escapeHtml(offer.text)}</p>
          </div>
          <small>${escapeHtml(offer.kind)}${amount}</small>
        </a>
      `
    })
    .join('')}</div>`
}

function renderSavedGridIfChanged(
  root: HTMLElement,
  state: MarketState
): void {
  const savedGrid = el(root, 'mk-saved-grid')
  const savedHeading = el(root, 'mk-saved-heading')
  if (!savedGrid) {
    return
  }

  if (savedHeading) {
    const nextHeading = `Saved listings (${state.savedIds.size})`
    if (savedHeading.textContent !== nextHeading) {
      savedHeading.textContent = nextHeading
    }
  }

  const savedItems = state.listings.filter((entry) =>
    state.savedIds.has(entry.id)
  )

  if (savedItems.length === 0) {
    savedGrid.outerHTML = `<p class='${css.hint}' id='mk-saved-grid'>Bookmark listings while browsing to compare or revisit them here.</p>`
    return
  }

  savedGrid.innerHTML = savedItems
    .map((item) => renderCardMarkup(item, state))
    .join('')
}

function renderQaSection(root: HTMLElement, state: MarketState): void {
  const item = findItem(state, state.detailId)
  const heading = el(root, 'mk-qa-heading')
  const body = el(root, 'mk-qa-body')
  if (!item || !body) {
    return
  }

  if (heading) {
    heading.textContent = `Public Q&A (${item.qa.length})`
  }

  if (item.qa.length === 0) {
    body.innerHTML = `<p class='${css.hint}'>No questions yet. Ask publicly about condition, fit, or handoff details.</p>`
    return
  }

  body.innerHTML = `<div class='${css.qaList}'>${item.qa
    .map(
      (q) => `
      <div class='${detailCss.qaItem}'>
        <p>${escapeHtml(q.text)}</p>
        <small>${escapeHtml(q.by)}${q.isSeller ? ' · Seller' : ''} · ${escapeHtml(q.time)}</small>
      </div>
    `
    )
    .join('')}</div>`
}

function renderBagDrawer(root: HTMLElement, state: MarketState): void {
  const body = el(root, 'mk-bag-body')
  if (!body) {
    return
  }

  const summary = computeBagSummary(
    state.bag,
    state.listings,
    state.query.currency
  )

  body.innerHTML = `
    ${
      summary.items.length > 0
        ? summary.items
            .map(({ entry, listing }) => {
              const href = listingHref(listing.id, state.query)
              const fulfillControl =
                listing.fulfillment.length > 1
                  ? `<select data-bag-fulfill='${escapeHtml(listing.id)}' aria-label='Fulfillment'>
                      <option value='pickup' ${entry.fulfillment === 'pickup' ? 'selected' : ''}>Pickup (Free)</option>
                      <option value='shipping' ${entry.fulfillment === 'shipping' ? 'selected' : ''}>Shipping</option>
                    </select>`
                  : `<span>${entry.fulfillment === 'digital' ? 'Instant download' : entry.fulfillment === 'pickup' ? 'Local pickup' : 'Shipping'}</span>`

              return `
                <div class='${css.bagItem}'>
                  <div class='${css.bagItemHead}'>
                    <a href='${escapeHtml(href)}' class='${css.bagTitleBtn}' style='text-decoration:none;color:inherit'>
                      ${escapeHtml(listing.title)}
                    </a>
                    <button type='button' class='${css.iconBtn}' data-size='sm' data-remove-bag='${escapeHtml(listing.id)}' aria-label='Remove'>${ic('x', 13)}</button>
                  </div>
                  <div class='${css.bagItemFoot}'>
                    <span>${escapeHtml(formatListingPrice(listing, state.query.currency))}</span>
                    ${fulfillControl}
                  </div>
                </div>
              `
            })
            .join('')
        : `<p class='${css.hint}'>Your bag is empty. Add items from any listing page to estimate pickup vs shipping totals.</p>`
    }
    ${
      summary.count > 0
        ? `<div class='${css.bagTotals}'>
            <div><span>Subtotal</span><span>${escapeHtml(summary.formattedSubtotal)}</span></div>
            <div><span>Est. shipping</span><span>${escapeHtml(summary.formattedShipping)}</span></div>
            <div class='${css.total}'><span>Total</span><span>${escapeHtml(summary.formattedTotal)}</span></div>
          </div>
          <button type='button' class='${css.primaryBtn}' data-size='lg' id='mk-checkout-btn'>Request reservation</button>
          <p class='${css.hint}'>Community handoff first — no payment card is charged here.</p>`
        : ''
    }
  `
}

function syncFormMode(root: HTMLElement, state: MarketState): void {
  root
    .querySelectorAll<HTMLButtonElement>('[data-f-mode]')
    .forEach((entry) => {
      const btn = entry
      const active = btn.dataset.fMode === state.formMode
      btn.dataset.active = active ? 'true' : 'false'
    })

  const priceWrap = el(root, 'mk-f-price-wrap')
  const priceLbl = el(root, 'mk-f-price-label')
  const tradeWrap = el(root, 'mk-f-trade-wrap')
  const locWrap = el(root, 'mk-f-loc-wrap')

  if (priceWrap) {
    priceWrap.hidden =
      state.formMode === 'free' || state.formMode === 'trade'
  }

  if (priceLbl) {
    priceLbl.textContent =
      state.formMode === 'iso' ? 'Max budget (USD)' : 'Price (USD)'
  }

  if (tradeWrap) {
    tradeWrap.hidden =
      state.formMode !== 'trade' && state.formMode !== 'iso'
  }

  if (locWrap) {
    locWrap.hidden = state.formMode === 'digital'
  }
}

function openPostModal(root: HTMLElement, state: MarketState): void {
  const modal = el(root, 'mk-post-modal')
  if (!modal) {
    return
  }

  const currentState = state
  currentState.editingId = ''
  currentState.formMode = state.activeView === 'iso' ? 'iso' : 'sale'
  syncFormMode(root, currentState)
  modal.hidden = false
  el<HTMLInputElement>(root, 'mk-f-title')?.focus()
}

function openOfferModal(
  root: HTMLElement,
  state: MarketState,
  kind: OfferRecord['kind'],
  item: Listing
): void {
  const modal = el(root, 'mk-offer-modal')
  const titleEl = el(root, 'mk-offer-title')
  const subEl = el(root, 'mk-offer-sub')
  const amtWrap = el(root, 'mk-offer-amt-wrap')
  const amtInput = el<HTMLInputElement>(root, 'mk-offer-amount')
  const noteLbl = el(root, 'mk-offer-note-lbl')
  const noteInput = el<HTMLTextAreaElement>(root, 'mk-offer-note')
  if (
    !modal ||
    !titleEl ||
    !subEl ||
    !amtWrap ||
    !noteLbl ||
    !noteInput
  ) {
    return
  }

  const currentState = state
  currentState.offerKind = kind
  currentState.offerTargetId = item.id
  titleEl.textContent =
    kind === 'offer'
      ? 'Make an offer'
      : kind === 'trade'
        ? 'Propose a trade'
        : kind === 'iso-reply'
          ? 'Offer your item'
          : 'Message seller'
  subEl.textContent = item.title
  amtWrap.hidden = kind === 'message' || kind === 'trade'

  if (amtInput && item.priceUsd > 0) {
    amtInput.value = String(Math.round(item.priceUsd * 0.9))
  }

  noteLbl.textContent =
    kind === 'trade'
      ? 'What are you offering to swap?'
      : kind === 'iso-reply'
        ? 'Describe condition, flaws & price'
        : 'Note to seller'
  noteInput.value = ''
  modal.hidden = false
  noteInput.focus()
}

function buildCommands(
  root: HTMLElement,
  state: MarketState
): CommandItem[] {
  return [
    ...state.listings.map((item) => ({
      label: item.title,
      meta: `${formatListingPrice(item, state.query.currency)}${item.city ? ` · ${item.city}` : ''}`,
      run: () => navigateTo(listingHref(item.id, state.query))
    })),
    ...CITIES.map((city) => ({
      label: `Filter city: ${city}`,
      meta: 'Pickup',
      run: () =>
        navigateTo(buildMarketHref(state.basePath, state.query, { city }))
    })),
    ...Object.entries(CURRENCY_META).map(([code, meta]) => ({
      label: `Currency: ${meta.label}`,
      meta: 'Display',
      run: () =>
        navigateTo(
          buildMarketHref(state.basePath, state.query, {
            currency: code as CurrencyCode
          })
        )
    })),
    {
      label: 'Post new listing / ISO',
      meta: 'Action',
      run: () => openPostModal(root, state)
    },
    {
      label: 'Open Ledger view',
      meta: 'View',
      run: () =>
        navigateTo(buildMarketHref('/marketplace/ledger', state.query))
    },
    {
      label: 'Open Wanted (ISO) board',
      meta: 'View',
      run: () =>
        navigateTo(
          buildMarketHref('/marketplace/wanted', state.query, {
            mode: 'all'
          })
        )
    },
    {
      label: 'Open Saved & Activity',
      meta: 'View',
      run: () =>
        navigateTo(buildMarketHref('/marketplace/saved', state.query))
    }
  ]
}

function renderPalette(
  root: HTMLElement,
  state: MarketState
): CommandItem[] {
  const input = el<HTMLInputElement>(root, 'mk-pal-input')
  const listEl = el(root, 'mk-pal-list')
  if (!listEl) {
    return []
  }

  const q = (input?.value ?? '').trim().toLowerCase()
  const filtered = buildCommands(root, state)
    .filter(
      (cmd) => !q || `${cmd.label} ${cmd.meta}`.toLowerCase().includes(q)
    )
    .slice(0, 14)

  const activeIdx = state.palIdx >= filtered.length ? 0 : state.palIdx
  const currentState = state
  currentState.palIdx = activeIdx

  listEl.innerHTML =
    filtered.length > 0
      ? filtered
          .map(
            (cmd, idx) => `
              <button type='button' class='${overlaysCss.palItem}' data-active='${idx === state.palIdx ? 'true' : 'false'}' data-pal-idx='${idx}'>
                <span>${escapeHtml(cmd.label)}</span>
                <small>${escapeHtml(cmd.meta)}</small>
              </button>
            `
          )
          .join('')
      : `<div class='${css.hint}' style='padding:12px'>No matching listings or commands.</div>`

  return filtered
}

function closeSellerPop(root: HTMLElement): void {
  const pop = el(root, 'mk-seller-pop')
  if (pop) {
    pop.hidden = true
  }
}

function closeOverlays(root: HTMLElement): void {
  for (const id of [
    'mk-post-modal',
    'mk-offer-modal',
    'mk-compare-modal',
    'mk-bag-drawer',
    'mk-palette'
  ]) {
    const node = el(root, id)
    if (node) {
      node.hidden = true
    }
  }

  closeSellerPop(root)
}

function openBag(): void {
  const rt = getMarket()
  if (!rt) {
    return
  }

  renderBagDrawer(rt.root, rt.state)
  const drawer = el(rt.root, 'mk-bag-drawer')
  if (drawer) {
    drawer.hidden = false
  }
}

export function resetFilters(): void {
  const rt = getMarket()
  if (!rt) {
    return
  }

  navigateTo(
    buildMarketHref(rt.state.basePath, rt.state.query, {
      mode: 'all',
      category: 'all',
      city: 'all',
      fulfillment: 'all',
      search: '',
      belowTypicalOnly: false,
      oboOnly: false
    })
  )
}

export function selectItem(ev: Event): void {
  const target = ev.currentTarget as HTMLElement | null
  const id = target?.dataset.selectItem ?? ''
  if (id) {
    navigateTo(listingHref(id))
  }
}

export function handleClick(ev: Event): void {
  const rt = getMarket()
  if (!rt) {
    return
  }

  const { root, state } = rt
  const target = ev.target as HTMLElement | null
  if (!target) {
    return
  }

  const palItem = target.closest<HTMLElement>('[data-pal-idx]')
  if (palItem) {
    const cmds = renderPalette(root, state)
    const chosen = cmds[Number(palItem.dataset.palIdx)]
    const pal = el(root, 'mk-palette')
    if (pal) {
      pal.hidden = true
    }

    chosen?.run()
    return
  }

  const sellerBtn = target.closest<HTMLElement>('[data-seller-id]')
  if (sellerBtn) {
    const seller = state.sellers[sellerBtn.dataset.sellerId ?? '']
    const pop = el(root, 'mk-seller-pop')
    if (seller && pop) {
      pop.innerHTML = `
        <div class='${detailCss.sellerPopHead}'>
          <img src='${escapeHtml(seller.avatar)}' alt='' data-illus='${seller.illus ? 'true' : 'false'}' referrerpolicy='no-referrer' />
          <div><strong>${escapeHtml(seller.name)}</strong><small>${escapeHtml(seller.handle)} · ${escapeHtml(seller.role)}</small></div>
        </div>
        <p>${escapeHtml(seller.bio)}</p>
        <footer>${escapeHtml(seller.city)} · ${seller.completed} sales/trades · ${seller.mutual} mutual gatherings</footer>
      `
      const rect = sellerBtn.getBoundingClientRect()
      pop.style.left = `${Math.min(window.innerWidth - 290, Math.max(12, rect.left))}px`
      pop.style.top = `${Math.min(window.innerHeight - 170, Math.max(12, rect.top - 12))}px`
      pop.hidden = false
    }

    return
  }

  if (target.closest('#mk-copy-link-btn')) {
    navigator.clipboard?.writeText(location.href).catch(() => {
      // WHY: Clipboard write may fail without user permission or secure context.
    })
    showToast(root, state, 'Listing link copied')
    return
  }

  if (target.closest('#mk-checkout-btn')) {
    showToast(
      root,
      state,
      `Reservation request sent for ${state.bag.length} item${state.bag.length > 1 ? 's' : ''}`
    )
    const drawer = el(root, 'mk-bag-drawer')
    if (drawer) {
      drawer.hidden = true
    }

    return
  }

  const saveBtn = target.closest<HTMLElement>('[data-toggle-save]')
  if (saveBtn) {
    ev.stopPropagation()
    const id = saveBtn.dataset.toggleSave ?? ''
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id)
      showToast(root, state, 'Removed from saved')
    } else {
      state.savedIds.add(id)
      showToast(root, state, 'Saved listing')
    }

    savePersisted(state)
    syncCountersAndButtons(root, state)

    if (state.activeView === 'saved') {
      renderSavedGridIfChanged(root, state)
      renderSavedOffers(root, state)
    }

    return
  }

  const cmpToggle = target.closest<HTMLElement>('[data-toggle-compare]')
  if (cmpToggle) {
    ev.stopPropagation()
    const id = cmpToggle.dataset.toggleCompare ?? ''
    if (state.compareIds.includes(id)) {
      state.compareIds = state.compareIds.filter((entry) => entry !== id)
    } else if (state.compareIds.length >= 3) {
      showToast(root, state, 'You can compare up to 3 listings')
      return
    } else {
      state.compareIds.push(id)
      showToast(
        root,
        state,
        `Added to compare (${state.compareIds.length}/3)`
      )
    }

    syncCountersAndButtons(root, state)
    return
  }

  const bagToggle = target.closest<HTMLElement>('[data-toggle-bag]')
  if (bagToggle) {
    const id = bagToggle.dataset.toggleBag ?? ''
    const item = findItem(state, id)
    if (!item) {
      return
    }

    if (state.bag.some((entry) => entry.listingId === id)) {
      state.bag = state.bag.filter((entry) => entry.listingId !== id)
      showToast(root, state, 'Removed from bag')
    } else {
      state.bag.push({
        listingId: id,
        fulfillment: item.fulfillment[0] ?? 'pickup'
      })
      showToast(root, state, 'Added to bag')
    }

    savePersisted(state)
    syncCountersAndButtons(root, state)
    renderBagDrawer(root, state)
    return
  }

  const rmBag = target.closest<HTMLElement>('[data-remove-bag]')
  if (rmBag) {
    state.bag = state.bag.filter(
      (entry) => entry.listingId !== rmBag.dataset.removeBag
    )
    savePersisted(state)
    syncCountersAndButtons(root, state)
    renderBagDrawer(root, state)
    return
  }

  const offerBtn = target.closest<HTMLElement>('[data-open-offer]')
  if (offerBtn) {
    ev.stopPropagation()
    const [kind, id] = (offerBtn.dataset.openOffer ?? '').split(':')
    const item = findItem(state, id ?? '')
    if (item && kind) {
      openOfferModal(root, state, kind as OfferRecord['kind'], item)
    }

    return
  }

  const imgBtn = target.closest<HTMLElement>('[data-img-idx]')
  if (imgBtn) {
    const src = imgBtn.dataset.imgSrc ?? ''
    const idx = Number(imgBtn.dataset.imgIdx ?? '0')
    const heroImg = el<HTMLImageElement>(root, 'mk-detail-hero-img')
    const counter = el(root, 'mk-detail-counter')
    const thumbBtns = root.querySelectorAll<HTMLElement>('[data-img-idx]')

    if (heroImg && src) {
      heroImg.src = src
    }

    if (counter) {
      counter.textContent = `${idx + 1} / ${thumbBtns.length}`
    }

    thumbBtns.forEach((entry) => {
      const btn = entry
      btn.dataset.active = btn === imgBtn ? 'true' : 'false'
    })
  }
}

export function handleSubmit(ev: Event): void {
  const rt = getMarket()
  if (!rt) {
    return
  }

  const { root, state } = rt
  const form = ev.target as HTMLFormElement | null
  if (form?.id !== 'mk-qa-form') {
    return
  }

  ev.preventDefault()
  const input = el<HTMLInputElement>(root, 'mk-qa-input')
  const item = findItem(state, state.detailId)
  const text = input?.value.trim() ?? ''
  if (!item || !text) {
    return
  }

  item.qa.push({
    id: `qa-${Date.now()}`,
    by: 'You',
    text,
    time: 'Just now'
  })
  state.qaOverrides[item.id] = item.qa.slice()
  if (input) {
    input.value = ''
  }

  savePersisted(state)
  showToast(root, state, 'Question posted')
  renderQaSection(root, state)
}

function parseQueryFromRoot(root: HTMLElement): MarketQueryState {
  return {
    mode: (root.dataset.mode as 'all' | ListingMode) || 'all',
    category: (root.dataset.category as 'all' | ListingCategory) || 'all',
    city: root.dataset.city || 'all',
    fulfillment:
      (root.dataset.fulfillment as 'all' | FulfillmentType) || 'all',
    search: root.dataset.search ?? '',
    belowTypicalOnly: root.dataset.belowTypical === 'true',
    oboOnly: root.dataset.obo === 'true',
    sort: (root.dataset.sort as SortMode) || 'newest',
    currency: (root.dataset.currency as CurrencyCode) || 'USD'
  }
}

export function setupMarketplace(event: Event): (() => void) | undefined {
  const root = event.target as MarketRoot
  const payload: MarketInitialPayload = {
    sellers: SELLERS,
    listings: SEED_LISTINGS,
    cities: [...CITIES],
    todayRefIso: TODAY_REF_ISO
  }
  const persisted = loadPersisted()
  const query = parseQueryFromRoot(root)
  const activeView =
    (root.dataset.view as MarketView | 'detail' | undefined) ?? 'grid'
  const basePath = root.dataset.basePath || '/marketplace'
  const detailWrap = el(root, 'mk-detail-wrap')
  const detailId = detailWrap?.dataset.detailId ?? ''

  const customListings = Array.isArray(persisted.customListings)
    ? persisted.customListings
    : []
  const qaOverrides = persisted.qaOverrides ?? {}
  const listings = mergeListings(
    payload.listings,
    customListings,
    qaOverrides
  )

  const state: MarketState = {
    activeView,
    basePath,
    query,
    detailId,
    editingId: '',
    formMode: activeView === 'iso' ? 'iso' : 'sale',
    offerKind: 'offer',
    offerTargetId: '',
    palIdx: 0,
    sellers: payload.sellers,
    listings,
    customListings,
    qaOverrides,
    savedIds: new Set(persisted.saved ?? DEFAULT_SAVED),
    compareIds: [],
    bag: persisted.bag ?? DEFAULT_BAG.slice(),
    offers: persisted.offers ?? [],
    toastTimer: null
  }

  const ac = new AbortController()
  const { signal } = ac
  const rt: MarketRuntime = { root, state, baseListings: payload.listings }
  root.__marketRt = rt

  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as HTMLElement | null
      if (!target) {
        return
      }

      if (
        !target.closest('#mk-seller-pop') &&
        !target.closest('[data-seller-id]')
      ) {
        closeSellerPop(root)
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (ev) => {
      const pal = el(root, 'mk-palette')
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault()
        if (pal) {
          pal.hidden = !pal.hidden
          if (!pal.hidden) {
            const input = el<HTMLInputElement>(root, 'mk-pal-input')
            if (input) {
              input.value = ''
              state.palIdx = 0
              renderPalette(root, state)
              input.focus()
            }
          }
        }

        return
      }

      if (ev.key === 'Escape') {
        closeOverlays(root)
        return
      }

      if (pal && !pal.hidden) {
        const cmds = renderPalette(root, state)
        if (ev.key === 'ArrowDown') {
          ev.preventDefault()
          state.palIdx = (state.palIdx + 1) % Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault()
          state.palIdx =
            (state.palIdx - 1 + Math.max(1, cmds.length)) %
            Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (ev.key === 'Enter') {
          ev.preventDefault()
          const chosen = cmds[state.palIdx]
          pal.hidden = true
          chosen?.run()
        }
      }
    },
    { signal }
  )

  document.addEventListener(
    'market:click',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) {
        handleClick(orig)
      }
    },
    { signal }
  )
  document.addEventListener('market:reset-filters', () => resetFilters(), {
    signal
  })
  document.addEventListener('market:open-bag', () => openBag(), { signal })
  document.addEventListener(
    'market:open-post-modal',
    () => openPostModal(root, state),
    { signal }
  )
  document.addEventListener(
    'market:open-palette',
    () => {
      const pal = el(root, 'mk-palette')
      const input = el<HTMLInputElement>(root, 'mk-pal-input')
      if (pal && input) {
        pal.hidden = false
        input.value = ''
        state.palIdx = 0
        renderPalette(root, state)
        input.focus()
      }
    },
    { signal }
  )
  document.addEventListener(
    'market:filter-palette',
    () => {
      state.palIdx = 0
      renderPalette(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:close-modal',
    (ev) => {
      const id = (ev as CustomEvent<{ id?: string }>).detail?.id ?? ''
      const modal = el(root, id)
      if (modal) {
        modal.hidden = true
      }
    },
    { signal }
  )
  document.addEventListener(
    'market:select-form-mode',
    (ev) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode
      state.formMode = (mode as ListingMode) ?? 'sale'
      syncFormMode(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:clear-compare',
    () => {
      state.compareIds = []
      const modal = el(root, 'mk-compare-modal')
      if (modal) {
        modal.hidden = true
      }

      syncCountersAndButtons(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:open-compare',
    () => {
      const modal = el(root, 'mk-compare-modal')
      const body = el(root, 'mk-compare-body')
      if (!modal || !body) {
        return
      }

      const items = state.compareIds
        .map((id) => findItem(state, id))
        .filter((entry): entry is Listing => Boolean(entry))
      if (items.length < 2) {
        return
      }

      body.innerHTML = `
        <div class='${css.compareGrid}'>
          ${items
            .map((item) => {
              const assess = assessPrice(item, state.query.currency)
              return `
                <div class='${css.cmpCol}'>
                  <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' referrerpolicy='no-referrer' />
                  <h3>${escapeHtml(item.title)}</h3>
                  <div class='${css.cmpRow}'><small>Price</small><strong>${escapeHtml(formatListingPrice(item, state.query.currency))}</strong>${assess.label ? ` · <span class='${assess.tone === 'good' ? catalogCss.toneGood : ''}'>${escapeHtml(assess.label)}</span>` : ''}</div>
                  <div class='${css.cmpRow}'><small>Condition</small>${escapeHtml(secondaryMetaLabel(item))}</div>
                  <div class='${css.cmpRow}'><small>Honest flaws</small>${escapeHtml(item.flaws)}</div>
                  <div class='${css.cmpRow}'><small>Included</small>${escapeHtml(item.included.join(', '))}</div>
                  <div class='${css.cmpRow}'><small>Fulfillment</small>${escapeHtml(item.city ? `${item.city} · ${item.fulfillment.join(' / ')}` : 'Instant digital')}</div>
                </div>
              `
            })
            .join('')}
        </div>
      `
      modal.hidden = false
    },
    { signal }
  )
  document.addEventListener(
    'market:filter-by-value',
    (ev) => {
      const checked = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      navigateTo(
        buildMarketHref(state.basePath, state.query, {
          belowTypicalOnly: checked
        })
      )
    },
    { signal }
  )
  document.addEventListener(
    'market:toggle-obo',
    (ev) => {
      const checked = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      navigateTo(
        buildMarketHref(state.basePath, state.query, { oboOnly: checked })
      )
    },
    { signal }
  )
  document.addEventListener(
    'market:sort',
    (ev) => {
      const sort = (ev as CustomEvent<{ sort?: string }>).detail?.sort
      if (!sort) {
        return
      }

      navigateTo(
        buildMarketHref(state.basePath, state.query, {
          sort: sort as SortMode
        })
      )
    },
    { signal }
  )
  document.addEventListener(
    'market:change-currency',
    (ev) => {
      const currency = (ev as CustomEvent<{ currency?: string }>).detail
        ?.currency
      if (!currency) {
        return
      }

      state.query = { ...state.query, currency: currency as CurrencyCode }
      savePersisted(state)
      navigateTo(
        buildMarketHref(location.pathname, state.query, {
          currency: currency as CurrencyCode
        })
      )
    },
    { signal }
  )
  document.addEventListener(
    'market:bag-fulfill',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ id?: string; fulfillment?: string }>
      ).detail
      if (!detail?.id || !detail.fulfillment) {
        return
      }

      state.bag = state.bag.map((entry) =>
        entry.listingId === detail.id
          ? { ...entry, fulfillment: detail.fulfillment as FulfillmentType }
          : entry
      )
      savePersisted(state)
      renderBagDrawer(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:submit-listing',
    () => {
      const title =
        el<HTMLInputElement>(root, 'mk-f-title')?.value.trim() ?? ''
      const flaws =
        el<HTMLInputElement>(root, 'mk-f-flaws')?.value.trim() ?? ''
      if (!title || !flaws) {
        return
      }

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
        .map((part) => part.trim())
        .filter(Boolean)
      const tradeFor =
        el<HTMLInputElement>(root, 'mk-f-trade')?.value.trim() || undefined
      const description =
        el<HTMLTextAreaElement>(root, 'mk-f-desc')?.value.trim() ||
        'Listed directly by a community member.'
      const obo = Boolean(el<HTMLInputElement>(root, 'mk-f-obo')?.checked)
      const id = `mk-custom-${Date.now()}`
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
        postedAt: new Date().toISOString(),
        flaws,
        included: included.length ? included : ['As pictured'],
        provenance: 'Community member listing posted on Tempo.',
        tradeFor,
        images: [imgMap[category]],
        description,
        qa: [],
        custom: true
      }

      state.customListings.unshift(record)
      state.listings = mergeListings(
        payload.listings,
        state.customListings,
        state.qaOverrides
      )
      savePersisted(state)
      const modal = el(root, 'mk-post-modal')
      if (modal) {
        modal.hidden = true
      }

      showToast(root, state, 'Listing published')
    },
    { signal }
  )
  document.addEventListener(
    'market:submit-offer',
    () => {
      const text =
        el<HTMLTextAreaElement>(root, 'mk-offer-note')?.value.trim() ?? ''
      const amtRaw = Number(
        el<HTMLInputElement>(root, 'mk-offer-amount')?.value ?? 0
      )
      if (!text || !state.offerTargetId) {
        return
      }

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
      const modal = el(root, 'mk-offer-modal')
      if (modal) {
        modal.hidden = true
      }

      showToast(root, state, 'Sent to member')

      if (state.activeView === 'saved') {
        renderSavedOffers(root, state)
      }
    },
    { signal }
  )

  syncCountersAndButtons(root, state)

  if (state.activeView === 'saved') {
    if (!setsEqual(state.savedIds, DEFAULT_SAVED)) {
      renderSavedGridIfChanged(root, state)
    }

    if (state.offers.length > 0) {
      renderSavedOffers(root, state)
    }
  }

  if (
    state.activeView === 'detail' &&
    detailId &&
    state.qaOverrides[detailId]
  ) {
    renderQaSection(root, state)
  }

  return () => {
    ac.abort()

    if (state.toastTimer) {
      clearTimeout(state.toastTimer)
    }

    if (root.__marketRt === rt) {
      delete root.__marketRt
    }
  }
}
