import * as detailCss from './Detail/style.css'
import * as catalogCss from './Catalog/style.css'
import * as overlaysCss from './Overlays/style.css'
import * as sidebarCss from './Sidebar/style.css'
import * as css from './style.css'
import {
  CATEGORY_META,
  CITIES,
  CONDITION_META,
  CURRENCY_META,
  DEFAULT_BAG,
  DEFAULT_SAVED,
  LISTING_IMAGES,
  MODE_META,
  SAFE_PICKUP_SPOTS,
  STORAGE_KEY,
  assessPrice,
  computeBagSummary,
  escapeHtml,
  filterAndSortListings,
  formatListingPrice,
  formatMoney,
  formatRelativeTime
} from './data.ts'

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

interface PersistedMarket {
  currency?: CurrencyCode
  saved?: string[]
  bag?: BagItem[]
  offers?: OfferRecord[]
  customListings?: Listing[]
  qaOverrides?: Record<string, QaNote[]>
}

interface MarketState {
  view: MarketView
  mode: 'all' | ListingMode
  category: 'all' | ListingCategory
  city: string
  fulfillment: 'all' | FulfillmentType
  search: string
  belowTypicalOnly: boolean
  oboOnly: boolean
  sort: SortMode
  currency: CurrencyCode
  detailId: string
  activeImageIdx: number
  lastScrollY: number
  editingId: string
  pendingDeleteId: string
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
  nowMs: number
  toastTimer: ReturnType<typeof setTimeout> | null
}

interface CommandItem {
  label: string
  meta: string
  run: () => void
}

function ic(name: string, size: number = 14): string {
  return `<svg class='${css.icon}' width='${size}' height='${size}' fill='currentColor' aria-hidden='true'><use href='#ph-${name}' /></svg>`
}

function el<T extends HTMLElement = HTMLElement>(
  root: HTMLElement,
  id: string
): T | null {
  return root.querySelector<T>(`#${id}`)
}

function secondaryMetaLabel(item: Listing): string {
  if (item.mode === 'digital') return 'Offline edition'
  if (item.mode === 'iso') return CATEGORY_META[item.category].label
  return CONDITION_META[item.condition].label
}

function loadPersisted(): PersistedMarket {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object'
      ? (parsed as PersistedMarket)
      : {}
  } catch {
    return {}
  }
}

function savePersisted(state: MarketState): void {
  try {
    const payload: PersistedMarket = {
      currency: state.currency,
      saved: Array.from(state.savedIds),
      bag: state.bag,
      offers: state.offers,
      customListings: state.customListings,
      qaOverrides: state.qaOverrides
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage quota errors
  }
}

function showToast(
  root: HTMLElement,
  state: MarketState,
  msg: string
): void {
  const toast = el(root, 'mk-toast')
  if (!toast) return
  toast.textContent = msg
  toast.hidden = false
  if (state.toastTimer) clearTimeout(state.toastTimer)
  state.toastTimer = setTimeout(() => {
    toast.hidden = true
  }, 2400)
}

function syncUrl(state: MarketState): void {
  try {
    const url = new URL(location.href)
    if (state.view !== 'grid') {
      url.searchParams.set('view', state.view)
    } else {
      url.searchParams.delete('view')
    }
    if (state.detailId) {
      url.searchParams.set('item', state.detailId)
    } else {
      url.searchParams.delete('item')
    }
    if (state.city !== 'all') {
      url.searchParams.set('city', state.city)
    } else {
      url.searchParams.delete('city')
    }
    if (url.search !== location.search) {
      history.replaceState(null, '', url.toString())
    }
  } catch {
    // ignore restricted history
  }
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
  return state.listings.find((l) => l.id === id)
}

function currentItems(state: MarketState): Listing[] {
  return filterAndSortListings(
    state.listings,
    {
      mode: state.mode,
      category: state.category,
      city: state.city,
      fulfillment: state.fulfillment,
      search: state.search,
      belowTypicalOnly: state.belowTypicalOnly,
      oboOnly: state.oboOnly,
      sort: state.sort
    },
    state.view === 'iso' ? 'iso' : 'grid'
  )
}

function getScrollHost(): HTMLElement | null {
  return document.getElementById('window-body')
}

function renderCardMarkup(item: Listing, state: MarketState): string {
  const assess = assessPrice(item, state.currency)
  const saved = state.savedIds.has(item.id)
  const comparing = state.compareIds.includes(item.id)
  return `
    <article class='${catalogCss.card}' data-select-item='${escapeHtml(item.id)}'>
      <div class='${catalogCss.cardMedia}'>
        <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' loading='lazy' referrerpolicy='no-referrer' />
      </div>
      <div class='${catalogCss.cardBody}'>
        <div class='${catalogCss.cardEyebrow}'>
          <span class='${css.modeDot} ${css[item.mode] ?? ""}'></span>
          <span>${MODE_META[item.mode].short}</span>
          <span aria-hidden='true'>·</span>
          <span>${escapeHtml(secondaryMetaLabel(item))}</span>
          ${item.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(item.city)}</span>` : ''}
        </div>
        <h2 class='${catalogCss.cardTitle}'>${escapeHtml(item.title)}</h2>
        <p class='${catalogCss.cardFlaw}'>${escapeHtml(item.flaws)}</p>
        <div class='${catalogCss.cardFoot}'>
          <strong class='${catalogCss.cardPrice}'>${escapeHtml(formatListingPrice(item, state.currency))}</strong>
          ${assess.tone === 'good' ? `<span class='${catalogCss.cardVerdict} ${css.good}'>Below typical</span>` : item.obo ? `<span class='${catalogCss.cardVerdict}'>OBO</span>` : ''}
        </div>
        <div class='${catalogCss.cardActions}'>
          <button type='button' class='${catalogCss.cardAct}${saved ? ' is-active' : ''}' data-toggle-save='${escapeHtml(item.id)}'>${ic('bookmark-simple', 12)}<span>${saved ? 'Saved' : 'Save'}</span></button>
          <button type='button' class='${catalogCss.cardAct}${comparing ? ' is-active' : ''}' data-toggle-compare='${escapeHtml(item.id)}'>${ic('scales', 12)}<span>${comparing ? 'Added' : 'Compare'}</span></button>
        </div>
      </div>
    </article>
  `
}

function renderSidebar(root: HTMLElement, state: MarketState): void {
  const isoCount = state.listings.filter(
    (l) => l.mode === 'iso'
  ).length
  const shown =
    state.view === 'saved'
      ? state.listings.filter((l) => state.savedIds.has(l.id))
      : currentItems(state)

  const sideCount = el(root, 'mk-side-count')
  if (sideCount) sideCount.textContent = String(shown.length)
  const isoBadge = el(root, 'mk-side-iso-count')
  if (isoBadge) isoBadge.textContent = String(isoCount)
  const savedSide = el(root, 'mk-side-saved-count')
  if (savedSide) savedSide.textContent = String(state.savedIds.size)
  const bagSide = el(root, 'mk-side-bag-count')
  if (bagSide) bagSide.textContent = String(state.bag.length)
  const bagBadge = el(root, 'mk-bag-badge')
  if (bagBadge) bagBadge.textContent = String(state.bag.length)

  const cmpBtn = el<HTMLButtonElement>(root, 'mk-open-compare-btn')
  const cmpLbl = el(root, 'mk-compare-label')
  if (cmpBtn && cmpLbl) {
    cmpLbl.textContent = `Compare (${state.compareIds.length}/3)`
    cmpBtn.disabled = state.compareIds.length < 2
  }

  root
    .querySelectorAll<HTMLButtonElement>('[data-mode]')
    .forEach((btn) => {
      const active = btn.dataset.mode === state.mode
      btn.classList.toggle(css.active, active)
      btn.dataset.active = active ? 'true' : 'false'
      btn.setAttribute('aria-pressed', active ? 'true' : 'false')
    })
  root
    .querySelectorAll<HTMLButtonElement>('[data-category]')
    .forEach((btn) => {
      const active = btn.dataset.category === state.category
      btn.classList.toggle(css.active, active)
      btn.dataset.active = active ? 'true' : 'false'
    })
  root
    .querySelectorAll<HTMLButtonElement>('[data-city]')
    .forEach((btn) => {
      const active = btn.dataset.city === state.city
      btn.classList.toggle(css.active, active)
      btn.dataset.active = active ? 'true' : 'false'
      btn.setAttribute('aria-pressed', active ? 'true' : 'false')
    })
  root
    .querySelectorAll<HTMLButtonElement>('[data-fulfillment]')
    .forEach((btn) => {
      const active = btn.dataset.fulfillment === state.fulfillment
      btn.classList.toggle(css.active, active)
      btn.dataset.active = active ? 'true' : 'false'
    })
  root
    .querySelectorAll<HTMLButtonElement>('[data-open-view]')
    .forEach((btn) => {
      const targetView = btn.dataset.openView
      const active =
        !state.detailId &&
        ((targetView === 'grid' &&
          (state.view === 'grid' || state.view === 'list')) ||
          targetView === state.view)
      btn.classList.toggle(css.active, active)
      btn.dataset.active = active ? 'true' : 'false'
    })

  const valChk = el<HTMLInputElement>(root, 'mk-flt-value')
  if (valChk) valChk.checked = state.belowTypicalOnly
  const oboChk = el<HTMLInputElement>(root, 'mk-flt-obo')
  if (oboChk) oboChk.checked = state.oboOnly
  const sortSel = el<HTMLSelectElement>(root, 'mk-sort-select')
  if (sortSel) sortSel.value = state.sort
  const curSel = el<HTMLSelectElement>(root, 'mk-currency-select')
  if (curSel) curSel.value = state.currency

  const chips: string[] = []
  if (state.mode !== 'all') chips.push(MODE_META[state.mode].label)
  if (state.category !== 'all')
    chips.push(CATEGORY_META[state.category].label)
  if (state.city !== 'all') chips.push(state.city)
  if (state.fulfillment !== 'all') chips.push(state.fulfillment)
  if (state.belowTypicalOnly) chips.push('Below typical')
  if (state.oboOnly) chips.push('OBO')
  if (state.search.trim()) chips.push(`“${state.search.trim()}”`)

  const ribbon = el(root, 'mk-filter-ribbon')
  const ribbonLbl = el(root, 'mk-filter-ribbon-label')
  const resetBtn = el(root, 'mk-reset-filters-btn')
  if (ribbon && ribbonLbl) {
    ribbon.hidden =
      Boolean(state.detailId) ||
      state.view === 'saved' ||
      chips.length === 0
    ribbonLbl.textContent = `${shown.length} matching · ${chips.join(' · ')}`
  }
  if (resetBtn) resetBtn.hidden = chips.length === 0

  const statEl = el(root, 'mk-intro-stat')
  if (statEl) {
    const activeCount = state.listings.filter(
      (l) => l.mode !== 'iso'
    ).length
    if (state.view === 'saved') {
      statEl.textContent = `${state.savedIds.size} saved · ${state.offers.length} offers`
    } else {
      statEl.textContent = `${activeCount} active · ${isoCount} wanted`
    }
  }
}

function renderBrowseStage(
  root: HTMLElement,
  state: MarketState
): void {
  const titleEl = el(root, 'mk-intro-title')
  const subEl = el(root, 'mk-intro-sub')
  const gridEl = el(root, 'mk-grid')
  const ledgerEl = el(root, 'mk-ledger')
  const isoEl = el(root, 'mk-iso-list')
  const savedEl = el(root, 'mk-saved-view')
  const emptyEl = el(root, 'mk-empty')
  if (!gridEl || !ledgerEl || !isoEl || !savedEl || !emptyEl) return

  root
    .querySelectorAll<HTMLButtonElement>('[data-view]')
    .forEach((tab) => {
      const active =
        !state.detailId && tab.dataset.view === state.view
      tab.classList.toggle(css.active, active)
      tab.dataset.active = active ? 'true' : 'false'
      tab.setAttribute('aria-selected', active ? 'true' : 'false')
    })

  if (state.view === 'saved') {
    if (titleEl && subEl) {
      titleEl.textContent = 'Saved & Activity'
      subEl.textContent =
        'Bookmarked listings, price checks, offers, and ISO replies in one place.'
    }
    gridEl.hidden = true
    ledgerEl.hidden = true
    isoEl.hidden = true
    emptyEl.hidden = true
    savedEl.hidden = false

    const savedItems = state.listings.filter((l) =>
      state.savedIds.has(l.id)
    )
    savedEl.innerHTML = `
      <section class='${sidebarCss.savedSec}'>
        <div class='${sidebarCss.secHead}'><span>Saved listings (${savedItems.length})</span></div>
        ${
          savedItems.length > 0
            ? `<div class='${catalogCss.grid}'>${savedItems.map((item) => renderCardMarkup(item, state)).join('')}</div>`
            : `<p class='${css.hint}'>Bookmark listings while browsing to compare or revisit them here.</p>`
        }
      </section>
      <section class='${sidebarCss.savedSec}'>
        <div class='${sidebarCss.secHead}'><span>Offers &amp; replies (${state.offers.length})</span></div>
        ${
          state.offers.length > 0
            ? `<div class='${detailCss.offersList}'>
                ${state.offers
                  .slice()
                  .reverse()
                  .map((o) => {
                    const target = findItem(state, o.listingId)
                    return `
                      <button type='button' class='${detailCss.offerRow}' data-select-item='${escapeHtml(o.listingId)}'>
                        <div>
                          <strong>${escapeHtml(target?.title ?? 'Listing')}</strong>
                          <p>${escapeHtml(o.text)}</p>
                        </div>
                        <small>${escapeHtml(o.kind)}${o.amountUsd ? ` · ${escapeHtml(formatMoney(o.amountUsd, state.currency))}` : ''}</small>
                      </button>
                    `
                  })
                  .join('')}
              </div>`
            : `<p class='${css.hint}'>Your sent offers, trade proposals, and ISO replies appear here.</p>`
        }
      </section>
    `
    return
  }

  savedEl.hidden = true
  const items = currentItems(state)

  if (titleEl && subEl) {
    if (state.view === 'iso') {
      titleEl.textContent = 'Wanted (ISO) Board'
      subEl.textContent =
        'Tell the community what you need before buying new — trade, repair, or source directly.'
    } else if (state.view === 'list') {
      titleEl.textContent = 'Marketplace Ledger'
      subEl.textContent =
        'Compact classifieds view with upfront flaws and fair-price benchmarks.'
    } else {
      titleEl.textContent = 'Community Marketplace'
      subEl.textContent =
        'Honest condition notes, fair-price checks, trades, and DRM-free digital work.'
    }
  }

  gridEl.hidden = state.view !== 'grid' || items.length === 0
  ledgerEl.hidden = state.view !== 'list' || items.length === 0
  isoEl.hidden = state.view !== 'iso' || items.length === 0
  emptyEl.hidden = items.length > 0

  if (items.length === 0) {
    gridEl.innerHTML = ''
    ledgerEl.innerHTML = ''
    isoEl.innerHTML = ''
    return
  }

  if (state.view === 'grid') {
    gridEl.innerHTML = items
      .map((item) => renderCardMarkup(item, state))
      .join('')
  } else if (state.view === 'list') {
    ledgerEl.innerHTML = items
      .map((item) => {
        const assess = assessPrice(item, state.currency)
        return `
          <article class='${catalogCss.ledgerRow}' data-select-item='${escapeHtml(item.id)}'>
            <div class='${catalogCss.ledgerThumb}'>
              <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='' loading='lazy' referrerpolicy='no-referrer' />
            </div>
            <div class='${catalogCss.ledgerMain}'>
              <div class='${catalogCss.cardEyebrow}'>
                <span class='${css.modeDot} ${css[item.mode] ?? ""}'></span>
                <span>${MODE_META[item.mode].short}</span>
                <span aria-hidden='true'>·</span>
                <span>${escapeHtml(secondaryMetaLabel(item))}</span>
                ${item.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(item.city)}</span>` : ''}
                <span aria-hidden='true'>·</span>
                <span>${escapeHtml(formatRelativeTime(item.postedAt, state.nowMs))}</span>
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.flaws)}</p>
            </div>
            <div class='${catalogCss.ledgerPrice}'>
              <strong>${escapeHtml(formatListingPrice(item, state.currency))}</strong>
              <small class='${assess.tone === 'good' ? css.good : ''}'>${assess.tone === 'good' ? 'Below typical' : item.obo ? 'OBO' : item.fulfillment.includes('digital') ? 'Instant download' : 'Fixed'}</small>
            </div>
          </article>
        `
      })
      .join('')
  } else {
    isoEl.innerHTML = items
      .map((item) => {
        const seller = state.sellers[item.sellerId]
        return `
          <article class='${catalogCss.isoCard}' data-select-item='${escapeHtml(item.id)}'>
            <div>
              <div class='${catalogCss.cardEyebrow}'>
                <span class='${css.modeDot} ${css.iso}'></span>
                <span>${escapeHtml(CATEGORY_META[item.category].label)}</span>
                ${item.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(item.city)}</span>` : ''}
                <span aria-hidden='true'>·</span>
                <span>${escapeHtml(seller?.name ?? 'Member')}</span>
                <span aria-hidden='true'>·</span>
                <span>${escapeHtml(formatRelativeTime(item.postedAt, state.nowMs))}</span>
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.description)}</p>
            </div>
            <div class='${catalogCss.isoSide}'>
              <strong>${escapeHtml(formatListingPrice(item, state.currency))}</strong>
              <button type='button' class='${css.ghostBtn} ${css.sm}' data-open-offer='iso-reply:${escapeHtml(item.id)}'>${ic('handshake', 13)}<span>I have this</span></button>
            </div>
          </article>
        `
      })
      .join('')
  }
}

function renderDetailView(
  root: HTMLElement,
  state: MarketState
): void {
  const wrap = el(root, 'mk-detail-wrap')
  if (!wrap) return
  const item = findItem(state, state.detailId)
  if (!item) {
    wrap.hidden = true
    wrap.innerHTML = ''
    return
  }

  const seller = state.sellers[item.sellerId]
  const assess = assessPrice(item, state.currency)
  const saved = state.savedIds.has(item.id)
  const comparing = state.compareIds.includes(item.id)
  const inBag = state.bag.some((b) => b.listingId === item.id)
  const imgIdx = Math.min(
    state.activeImageIdx,
    Math.max(0, item.images.length - 1)
  )
  const canBuy =
    item.mode === 'sale' ||
    item.mode === 'digital' ||
    item.mode === 'free'
  const backLabel =
    state.view === 'iso'
      ? 'Back to Wanted (ISO)'
      : state.view === 'saved'
        ? 'Back to Saved'
        : state.view === 'list'
          ? 'Back to Ledger'
          : 'Back to Marketplace'

  const primaryRelated = state.listings.filter(
    (l) =>
      l.id !== item.id &&
      l.mode !== 'iso' &&
      (l.category === item.category || l.sellerId === item.sellerId)
  )
  const fallbackRelated = state.listings.filter(
    (l) =>
      l.id !== item.id &&
      l.mode !== 'iso' &&
      !primaryRelated.some((p) => p.id === l.id)
  )
  const related = [...primaryRelated, ...fallbackRelated].slice(0, 3)

  wrap.hidden = false
  wrap.innerHTML = `
    <div class='${detailCss.detTopbar}'>
      <button type='button' class='${detailCss.backBtn}' id='mk-back-btn'>
        ${ic('arrow-left', 15)}
        <span>${backLabel}</span>
      </button>
      <div class='${detailCss.detCrumbs}'>
        <span>${escapeHtml(CATEGORY_META[item.category].label)}</span>
        ${item.city ? `<span aria-hidden='true'>·</span><span>${escapeHtml(item.city)}</span>` : ''}
      </div>
      <div class='${css.detTopActions}'>
        <button type='button' class='${css.ghostBtn} ${css.sm}${saved ? ' is-active' : ''}' data-toggle-save='${escapeHtml(item.id)}'>
          ${ic('bookmark-simple', 13)}
          <span>${saved ? 'Saved' : 'Save'}</span>
        </button>
        <button type='button' class='${css.ghostBtn} ${css.sm}${comparing ? ' is-active' : ''}' data-toggle-compare='${escapeHtml(item.id)}'>
          ${ic('scales', 13)}
          <span>${comparing ? 'Comparing' : 'Compare'}</span>
        </button>
        <button type='button' class='${css.ghostBtn} ${css.sm}' id='mk-copy-link-btn'>
          ${ic('copy', 13)}
          <span>Share</span>
        </button>
        ${
          item.custom
            ? `<button type='button' class='${css.ghostBtn} ${css.sm}' id='mk-edit-btn'>${ic('pencil-simple', 13)}<span>Edit</span></button>
               <button type='button' class='${css.ghostBtn} ${css.sm} ${css.danger}' id='mk-delete-btn'>${ic('trash', 13)}<span>${state.pendingDeleteId === item.id ? 'Confirm?' : 'Delete'}</span></button>`
            : ''
        }
      </div>
    </div>

    <div class='${detailCss.detGrid}'>
      <div class='${css.detMediaCol}'>
        <div class='${css.detHero}'>
          <img src='${escapeHtml(item.images[imgIdx] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' referrerpolicy='no-referrer' />
          ${item.images.length > 1 ? `<span class='${css.detCounter}'>${imgIdx + 1} / ${item.images.length}</span>` : ''}
        </div>
        ${
          item.images.length > 1
            ? `<div class='${css.thumbStrip}'>
                ${item.images
                  .map(
                    (src, i) => `
                  <button type='button' class='${detailCss.thumbBtn}${i === imgIdx ? ' is-active' : ''}' data-img-idx='${i}' aria-label='Photo ${i + 1}'>
                    <img src='${escapeHtml(src)}' alt='' referrerpolicy='no-referrer' />
                  </button>
                `
                  )
                  .join('')}
              </div>`
            : ''
        }

        <div class='${css.flawBox}'>
          <strong>Honest condition disclosure</strong>
          <p>${escapeHtml(item.flaws)}</p>
        </div>

        ${
          item.tradeFor
            ? `<div class='${css.flawBox}'>
                <strong>Trade preferences</strong>
                <p>${escapeHtml(item.tradeFor)}</p>
              </div>`
            : ''
        }

        <section class='${css.detBlock}'>
          <div class='${sidebarCss.secHead}'><span>Included &amp; provenance</span></div>
          <ul class='${css.checkList}'>
            ${item.included.map((inc) => `<li>${ic('check', 14)}<span>${escapeHtml(inc)}</span></li>`).join('')}
          </ul>
          ${item.year || item.usage ? `<div class='${css.detMetaRow}'>${ic('clock', 14)}<span>${escapeHtml([item.year ? `Purchased ${item.year}` : '', item.usage ?? ''].filter(Boolean).join(' · '))}</span></div>` : ''}
          <div class='${css.detMetaRow}'>${ic('info', 14)}<span>${escapeHtml(item.provenance)}</span></div>
          ${item.license ? `<div class='${css.detMetaRow}'>${ic('seal-check', 14)}<span>${escapeHtml(item.license)}</span></div>` : ''}
          ${item.checksum ? `<div class='${css.detMetaRow}'>${ic('package', 14)}<code>${escapeHtml(item.checksum)}</code></div>` : ''}
        </section>
      </div>

      <div class='${css.detInfoCol}'>
        <div class='${css.detBuyCard}'>
          <div class='${catalogCss.detEyebrow}'>
            <span class='${css.modeDot} ${css[item.mode] ?? ""}'></span>
            <span>${MODE_META[item.mode].label}</span>
            <span aria-hidden='true'>·</span>
            <span>${escapeHtml(secondaryMetaLabel(item))}</span>
            <span aria-hidden='true'>·</span>
            <span>${escapeHtml(formatRelativeTime(item.postedAt, state.nowMs))}</span>
          </div>

          <h1 class='${detailCss.detTitle}'>${escapeHtml(item.title)}</h1>

          <div class='${css.detPriceRow}'>
            <strong class='${detailCss.detPrice}'>${escapeHtml(formatListingPrice(item, state.currency))}</strong>
            ${item.originalPriceUsd ? `<span class='${css.detOrig}'>${escapeHtml(formatMoney(item.originalPriceUsd, state.currency))}</span>` : ''}
            ${item.obo ? `<span class='${css.detSub}'>Open to offers</span>` : ''}
          </div>

          ${
            assess.tone !== 'none'
              ? `<div class='${css.priceMeter}'>
                  <div class='${css.priceTrack}'>
                    <span class='${css.priceBand}' aria-hidden='true'></span>
                    <i class='is-${assess.tone}' style='left:${assess.positionPct}%'></i>
                  </div>
                  <p class='${css.priceVerdict} ${css[assess.tone] ?? ""}'>${escapeHtml(assess.label)}</p>
                </div>`
              : ''
          }

          <p class='${css.detDesc}'>${escapeHtml(item.description)}</p>

          <div class='${css.detCtaStack}'>
            ${
              canBuy
                ? `<button type='button' class='${css.primaryBtn} ${css.lg}${inBag ? ' is-active' : ''}' data-toggle-bag='${escapeHtml(item.id)}'>
                    ${ic(inBag ? 'check' : 'shopping-bag', 15)}
                    <span>${inBag ? 'In bag' : item.mode === 'free' ? 'Claim item' : 'Add to bag'}</span>
                  </button>`
                : `<button type='button' class='${css.primaryBtn} ${css.lg}' data-open-offer='${item.mode === 'iso' ? 'iso-reply' : 'trade'}:${escapeHtml(item.id)}'>
                    ${ic('handshake', 15)}
                    <span>${item.mode === 'iso' ? 'I have this' : 'Propose trade'}</span>
                  </button>`
            }
            <button type='button' class='${css.ghostBtn} ${css.lg}' data-open-offer='${item.mode === 'sale' && item.obo ? 'offer' : 'message'}:${escapeHtml(item.id)}'>
              ${ic(item.mode === 'sale' && item.obo ? 'tag' : 'chat-circle', 15)}
              <span>${item.mode === 'sale' && item.obo ? 'Make an offer' : 'Message member'}</span>
            </button>
          </div>

          ${
            item.city
              ? `<div class='${css.detLogistics}'>
                  <div class='${css.detMetaRow}'>${ic('map-pin', 14)}<span>${escapeHtml(item.pickupSpot ?? item.city)} (${escapeHtml(item.city)})</span></div>
                  <div class='${css.detMetaRow}'>${ic('truck', 14)}<span>${item.fulfillment.includes('shipping') ? 'Insured shipping or safe local handoff' : 'Local in-person pickup only'}</span></div>
                </div>`
              : `<div class='${css.detLogistics}'>
                  <div class='${css.detMetaRow}'>${ic('package', 14)}<span>Instant DRM-free offline download · zero launcher</span></div>
                </div>`
          }

          ${
            seller
              ? `<div class='${css.detMember}'>
                  <div class='${sidebarCss.secHead}'><span>Listed by</span></div>
                  <button type='button' class='${detailCss.sellerBtn}' data-seller-id='${escapeHtml(seller.id)}'>
                    <img src='${escapeHtml(seller.avatar)}' alt='' class='${seller.illus ? css.illus : ""}' referrerpolicy='no-referrer' />
                    <div>
                      <strong>${escapeHtml(seller.name)}</strong>
                      <small>${escapeHtml(seller.city)} · ${seller.completed} completed · ${escapeHtml(seller.responseTime)}</small>
                    </div>
                  </button>
                </div>`
              : ''
          }
        </div>
      </div>
    </div>

    <section class='${css.detQa}'>
      <div class='${sidebarCss.secHead}'><span>Public Q&amp;A (${item.qa.length})</span></div>
      ${
        item.qa.length > 0
          ? `<div class='${css.qaList}'>
              ${item.qa
                .map(
                  (q) => `
                <div class='${detailCss.qaItem}'>
                  <p>${escapeHtml(q.text)}</p>
                  <small>${escapeHtml(q.by)}${q.isSeller ? ' · Seller' : ''} · ${escapeHtml(q.time)}</small>
                </div>
              `
                )
                .join('')}
            </div>`
          : `<p class='${css.hint}'>No questions yet. Ask publicly about condition, fit, or handoff details.</p>`
      }
      <form class='${css.qaForm}' id='mk-qa-form'>
        <input id='mk-qa-input' type='text' maxlength='240' placeholder='Ask a public question about this listing…' />
        <button type='submit' class='${css.primaryBtn}'>Ask question</button>
      </form>
    </section>

    ${
      related.length > 0
        ? `<section class='${css.detRelated}'>
            <div class='${sidebarCss.secHead}'><span>More in the marketplace</span></div>
            <div class='${catalogCss.grid}'>
              ${related.map((r) => renderCardMarkup(r, state)).join('')}
            </div>
          </section>`
        : ''
    }
  `
}

function renderBagDrawer(
  root: HTMLElement,
  state: MarketState
): void {
  const body = el(root, 'mk-bag-body')
  if (!body) return
  const summary = computeBagSummary(
    state.bag,
    state.listings,
    state.currency
  )
  body.innerHTML = `
    ${
      summary.items.length > 0
        ? summary.items
            .map(
              ({ entry, listing }) => `
        <div class='${css.bagItem}'>
          <div class='${css.bagItemHead}'>
            <button type='button' class='${css.bagTitleBtn}' data-select-item='${escapeHtml(listing.id)}'>
              ${escapeHtml(listing.title)}
            </button>
            <button type='button' class='${css.iconBtn} ${css.sm}' data-remove-bag='${escapeHtml(listing.id)}' aria-label='Remove'>${ic('x', 13)}</button>
          </div>
          <div class='${css.bagItemFoot}'>
            <span>${escapeHtml(formatListingPrice(listing, state.currency))}</span>
            ${
              listing.fulfillment.length > 1
                ? `<select data-bag-fulfill='${escapeHtml(listing.id)}' aria-label='Fulfillment'>
                  <option value='pickup' ${entry.fulfillment === 'pickup' ? 'selected' : ''}>Pickup (Free)</option>
                  <option value='shipping' ${entry.fulfillment === 'shipping' ? 'selected' : ''}>Shipping</option>
                </select>`
                : `<span>${entry.fulfillment === 'digital' ? 'Instant download' : entry.fulfillment === 'pickup' ? 'Local pickup' : 'Shipping'}</span>`
            }
          </div>
        </div>
      `
            )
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
        <button type='button' class='${css.primaryBtn} ${css.lg}' id='mk-checkout-btn'>Request reservation</button>
        <p class='${css.hint}'>Community handoff first — no payment card is charged here.</p>`
        : ''
    }
  `
}

function renderAll(
  root: HTMLElement,
  state: MarketState,
  shouldSyncUrl: boolean = true
): void {
  renderSidebar(root, state)
  const browseWrap = el(root, 'mk-browse-wrap')
  const detailWrap = el(root, 'mk-detail-wrap')
  const hasDetail = Boolean(
    state.detailId && findItem(state, state.detailId)
  )

  if (browseWrap && detailWrap) {
    browseWrap.hidden = hasDetail
    detailWrap.hidden = !hasDetail
  }

  if (hasDetail) {
    root
      .querySelectorAll<HTMLButtonElement>('[data-view]')
      .forEach((tab) => {
        tab.classList.remove(css.active)
        tab.dataset.active = 'false'
        tab.setAttribute('aria-selected', 'false')
      })
    renderDetailView(root, state)
  } else {
    state.detailId = ''
    renderBrowseStage(root, state)
    if (detailWrap) {
      detailWrap.hidden = true
      detailWrap.innerHTML = ''
    }
  }

  renderBagDrawer(root, state)

  if (shouldSyncUrl) {
    syncUrl(state)
  }
}

function openPostModal(
  root: HTMLElement,
  state: MarketState,
  editItem?: Listing
): void {
  const modal = el(root, 'mk-post-modal')
  const titleEl = el(root, 'mk-post-title')
  const submitEl = el(root, 'mk-f-submit')
  if (!modal) return

  state.editingId = editItem?.id ?? ''
  state.formMode =
    editItem?.mode ?? (state.view === 'iso' ? 'iso' : 'sale')
  if (titleEl)
    titleEl.textContent = editItem ? 'Edit listing' : 'Post a listing'
  if (submitEl)
    submitEl.textContent = editItem
      ? 'Save changes'
      : 'Publish listing'

  const setVal = (id: string, val: string) => {
    const node = el<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >(root, id)
    if (node) node.value = val
  }

  setVal('mk-f-id', editItem?.id ?? '')
  setVal('mk-f-title', editItem?.title ?? '')
  setVal('mk-f-category', editItem?.category ?? 'keyboards')
  setVal('mk-f-price', String(editItem?.priceUsd ?? 120))
  setVal('mk-f-condition', editItem?.condition ?? 'good')
  setVal('mk-f-city', editItem?.city ?? 'Tbilisi')
  setVal(
    'mk-f-fulfill',
    editItem?.fulfillment.includes('digital')
      ? 'digital'
      : editItem?.fulfillment.length === 2
        ? 'both'
        : (editItem?.fulfillment[0] ?? 'both')
  )
  setVal('mk-f-trade', editItem?.tradeFor ?? '')
  setVal('mk-f-flaws', editItem?.flaws ?? '')
  setVal('mk-f-included', editItem?.included.join(', ') ?? '')
  setVal('mk-f-desc', editItem?.description ?? '')
  const oboChk = el<HTMLInputElement>(root, 'mk-f-obo')
  if (oboChk) oboChk.checked = Boolean(editItem?.obo)

  syncFormMode(root, state)
  modal.hidden = false
  el<HTMLInputElement>(root, 'mk-f-title')?.focus()
}

function syncFormMode(root: HTMLElement, state: MarketState): void {
  root
    .querySelectorAll<HTMLButtonElement>('[data-f-mode]')
    .forEach((btn) => {
      const active = btn.dataset.fMode === state.formMode
      btn.classList.toggle(css.active, active)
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
  if (tradeWrap)
    tradeWrap.hidden =
      state.formMode !== 'trade' && state.formMode !== 'iso'
  if (locWrap) locWrap.hidden = state.formMode === 'digital'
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
  )
    return

  state.offerKind = kind
  state.offerTargetId = item.id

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

function openListingDetail(
  root: HTMLElement,
  state: MarketState,
  id: string
): void {
  if (!findItem(state, id)) return
  const scroller = getScrollHost()
  if (!state.detailId && scroller) {
    state.lastScrollY = scroller.scrollTop
  }
  state.detailId = id
  state.activeImageIdx = 0
  state.pendingDeleteId = ''
  const bag = el(root, 'mk-bag-drawer')
  if (bag) bag.hidden = true
  renderAll(root, state)
  if (scroller) scroller.scrollTop = 0
}

function closeListingDetail(
  root: HTMLElement,
  state: MarketState
): void {
  state.detailId = ''
  state.pendingDeleteId = ''
  renderAll(root, state)
  const scroller = getScrollHost()
  if (scroller) scroller.scrollTop = state.lastScrollY
}

function buildCommands(
  root: HTMLElement,
  state: MarketState
): CommandItem[] {
  return [
    ...state.listings.map((item) => ({
      label: item.title,
      meta: `${formatListingPrice(item, state.currency)}${item.city ? ` · ${item.city}` : ''}`,
      run: () => openListingDetail(root, state, item.id)
    })),
    ...CITIES.map((city) => ({
      label: `Filter city: ${city}`,
      meta: 'Pickup',
      run: () => {
        state.detailId = ''
        state.city = city
        renderAll(root, state)
      }
    })),
    ...Object.entries(CURRENCY_META).map(([code, meta]) => ({
      label: `Currency: ${meta.label}`,
      meta: 'Display',
      run: () => {
        state.currency = code as CurrencyCode
        savePersisted(state)
        renderAll(root, state, false)
      }
    })),
    {
      label: 'Post new listing / ISO',
      meta: 'Action',
      run: () => openPostModal(root, state)
    },
    {
      label: 'Open Wanted (ISO) board',
      meta: 'View',
      run: () => {
        state.detailId = ''
        state.view = 'iso'
        renderAll(root, state)
      }
    },
    {
      label: 'Open Saved & Activity',
      meta: 'View',
      run: () => {
        state.detailId = ''
        state.view = 'saved'
        renderAll(root, state)
      }
    }
  ]
}

function renderPalette(
  root: HTMLElement,
  state: MarketState
): CommandItem[] {
  const input = el<HTMLInputElement>(root, 'mk-pal-input')
  const listEl = el(root, 'mk-pal-list')
  if (!listEl) return []
  const q = (input?.value ?? '').trim().toLowerCase()
  const filtered = buildCommands(root, state)
    .filter(
      (c) => !q || `${c.label} ${c.meta}`.toLowerCase().includes(q)
    )
    .slice(0, 14)
  if (state.palIdx >= filtered.length) state.palIdx = 0
  listEl.innerHTML =
    filtered.length > 0
      ? filtered
          .map(
            (c, i) => `
          <button type='button' class='${overlaysCss.palItem}${i === state.palIdx ? ' is-active' : ''}' data-pal-idx='${i}'>
            <span>${escapeHtml(c.label)}</span>
            <small>${escapeHtml(c.meta)}</small>
          </button>
        `
          )
          .join('')
      : `<div class='${css.hint}' style='padding:12px'>No matching listings or commands.</div>`
  return filtered
}

interface MarketRuntime {
  root: HTMLElement
  state: MarketState
  baseListings: Listing[]
}

let activeMarket: MarketRuntime | null = null

function closeSellerPop(root: HTMLElement): void {
  const pop = el(root, 'mk-seller-pop')
  if (pop) pop.hidden = true
}

function closeOverlays(root: HTMLElement): void {
  for (const id of [
    'mk-post-modal',
    'mk-offer-modal',
    'mk-compare-modal',
    'mk-bag-drawer',
    'mk-palette'
  ]) {
    const m = el(root, id)
    if (m) m.hidden = true
  }
  closeSellerPop(root)
}

function resetMarketFilters(root: HTMLElement, state: MarketState): void {
  state.mode = 'all'
  state.category = 'all'
  state.city = 'all'
  state.fulfillment = 'all'
  state.search = ''
  state.belowTypicalOnly = false
  state.oboOnly = false
  state.detailId = ''
  renderAll(root, state)
}

function openBag(): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  renderBagDrawer(root, state)
  const drawer = el(root, 'mk-bag-drawer')
  if (drawer) drawer.hidden = false
}

export function resetFilters(): void {
  if (!activeMarket) return
  resetMarketFilters(activeMarket.root, activeMarket.state)
}

export function selectItem(ev: Event): void {
  if (!activeMarket) return
  const elTarget = ev.currentTarget as HTMLElement | null
  const id = elTarget?.dataset.selectItem ?? ''
  if (id) openListingDetail(activeMarket.root, activeMarket.state, id)
}

export function handleClick(ev: Event): void {
  if (!activeMarket) return
  const { root, state, baseListings } = activeMarket
  const target = ev.target as HTMLElement | null
  if (!target) return

  if (target.closest('#mk-back-btn')) {
    closeListingDetail(root, state)
    return
  }

  const palItem = target.closest<HTMLElement>('[data-pal-idx]')
  if (palItem) {
    const cmds = renderPalette(root, state)
    const chosen = cmds[Number(palItem.dataset.palIdx)]
    const pal = el(root, 'mk-palette')
    if (pal) pal.hidden = true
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
          <img src='${escapeHtml(seller.avatar)}' alt='' class='${seller.illus ? css.illus : ""}' referrerpolicy='no-referrer' />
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

  if (target.closest('#mk-edit-btn')) {
    const item = findItem(state, state.detailId)
    if (item && item.custom) openPostModal(root, state, item)
    return
  }

  if (target.closest('#mk-delete-btn')) {
    if (state.pendingDeleteId !== state.detailId) {
      state.pendingDeleteId = state.detailId
      renderDetailView(root, state)
      return
    }
    const delId = state.detailId
    state.customListings = state.customListings.filter(
      (l) => l.id !== delId
    )
    state.bag = state.bag.filter((b) => b.listingId !== delId)
    state.savedIds.delete(delId)
    state.compareIds = state.compareIds.filter((id) => id !== delId)
    state.pendingDeleteId = ''
    state.detailId = ''
    state.listings = mergeListings(
      baseListings,
      state.customListings,
      state.qaOverrides
    )
    savePersisted(state)
    showToast(root, state, 'Listing removed')
    renderAll(root, state)
    return
  }

  if (target.closest('#mk-copy-link-btn')) {
    const url = new URL(location.href)
    url.searchParams.set('item', state.detailId)
    navigator.clipboard?.writeText(url.toString()).catch(() => {})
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
    if (drawer) drawer.hidden = true
    return
  }

  if (target.closest('[data-reset-filters]')) {
    resetMarketFilters(root, state)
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
    renderAll(root, state, false)
    return
  }

  const cmpToggle = target.closest<HTMLElement>('[data-toggle-compare]')
  if (cmpToggle) {
    ev.stopPropagation()
    const id = cmpToggle.dataset.toggleCompare ?? ''
    if (state.compareIds.includes(id)) {
      state.compareIds = state.compareIds.filter((x) => x !== id)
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
    renderAll(root, state, false)
    return
  }

  const bagToggle = target.closest<HTMLElement>('[data-toggle-bag]')
  if (bagToggle) {
    const id = bagToggle.dataset.toggleBag ?? ''
    const item = findItem(state, id)
    if (!item) return
    if (state.bag.some((b) => b.listingId === id)) {
      state.bag = state.bag.filter((b) => b.listingId !== id)
      showToast(root, state, 'Removed from bag')
    } else {
      state.bag.push({
        listingId: id,
        fulfillment: item.fulfillment[0] ?? 'pickup'
      })
      showToast(root, state, 'Added to bag')
    }
    savePersisted(state)
    renderAll(root, state, false)
    return
  }

  const rmBag = target.closest<HTMLElement>('[data-remove-bag]')
  if (rmBag) {
    state.bag = state.bag.filter(
      (b) => b.listingId !== rmBag.dataset.removeBag
    )
    savePersisted(state)
    renderAll(root, state, false)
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
    state.activeImageIdx = Number(imgBtn.dataset.imgIdx)
    renderDetailView(root, state)
    return
  }

  const sel = target.closest<HTMLElement>('[data-select-item]')
  if (sel) {
    const id = sel.dataset.selectItem ?? ''
    openListingDetail(root, state, id)
  }
}

export function handleSubmit(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const form = ev.target as HTMLFormElement | null
  if (form?.id === 'mk-qa-form') {
    ev.preventDefault()
    const input = el<HTMLInputElement>(root, 'mk-qa-input')
    const item = findItem(state, state.detailId)
    const text = input?.value.trim() ?? ''
    if (!item || !text) return
    item.qa.push({
      id: `qa-${Date.now()}`,
      by: 'You',
      text,
      time: 'Just now'
    })
    state.qaOverrides[item.id] = item.qa.slice()
    savePersisted(state)
    showToast(root, state, 'Question posted')
    renderDetailView(root, state)
  }
}

function initMarketplace(): (() => void) | undefined {
  const root = document.getElementById('marketplace-root')
  if (!root || root.dataset.mounted === 'true') return undefined
  root.dataset.mounted = 'true'

  const rawInit = root.dataset.init
  if (!rawInit) return undefined
  const payload = JSON.parse(rawInit) as MarketInitialPayload
  const persisted = loadPersisted()

  const params = new URLSearchParams(location.search)
  const vParam = params.get('view')
  const initialView: MarketView =
    vParam === 'list' ||
    vParam === 'iso' ||
    vParam === 'saved' ||
    vParam === 'grid'
      ? vParam
      : 'grid'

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
    view: initialView,
    mode: 'all',
    category: 'all',
    city: params.get('city') || 'all',
    fulfillment: 'all',
    search: '',
    belowTypicalOnly: false,
    oboOnly: false,
    sort: 'newest',
    currency: persisted.currency ?? 'USD',
    detailId: params.get('item') || '',
    activeImageIdx: 0,
    lastScrollY: 0,
    editingId: '',
    pendingDeleteId: '',
    formMode: 'sale',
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
    nowMs: new Date(payload.todayRefIso).getTime(),
    toastTimer: null
  }

  const ac = new AbortController()
  const { signal } = ac
  activeMarket = { root, state, baseListings: payload.listings }

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null
      if (!target) return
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
    (event) => {
      const pal = el(root, 'mk-palette')
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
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
      if (event.key === 'Escape') {
        closeOverlays(root)
        return
      }
      if (pal && !pal.hidden) {
        const cmds = renderPalette(root, state)
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          state.palIdx = (state.palIdx + 1) % Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          state.palIdx =
            (state.palIdx - 1 + Math.max(1, cmds.length)) %
            Math.max(1, cmds.length)
          renderPalette(root, state)
        } else if (event.key === 'Enter') {
          event.preventDefault()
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
      if (orig) handleClick(orig)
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
      const m = el(root, id)
      if (m) m.hidden = true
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
      const m = el(root, 'mk-compare-modal')
      if (m) m.hidden = true
      renderAll(root, state, false)
    },
    { signal }
  )
  document.addEventListener(
    'market:open-compare',
    () => {
      const modal = el(root, 'mk-compare-modal')
      const body = el(root, 'mk-compare-body')
      if (!modal || !body) return
      const items = state.compareIds
        .map((id) => findItem(state, id))
        .filter((x): x is Listing => Boolean(x))
      if (items.length < 2) return

      body.innerHTML = `
        <div class='${css.compareGrid}'>
          ${items
            .map((item) => {
              const assess = assessPrice(item, state.currency)
              return `
              <div class='${css.cmpCol}'>
                <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' referrerpolicy='no-referrer' />
                <h3>${escapeHtml(item.title)}</h3>
                <div class='${css.cmpRow}'><small>Price</small><strong>${escapeHtml(formatListingPrice(item, state.currency))}</strong>${assess.label ? ` · <span class='${assess.tone === 'good' ? catalogCss.toneGood : ''}'>${escapeHtml(assess.label)}</span>` : ''}</div>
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
    'market:open-view',
    (ev) => {
      const view = (ev as CustomEvent<{ view?: string }>).detail?.view
      state.view = (view as MarketView) ?? 'grid'
      state.detailId = ''
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:select-view-tab',
    (ev) => {
      const view = (ev as CustomEvent<{ view?: string }>).detail?.view
      state.view = (view as MarketView) ?? 'grid'
      state.detailId = ''
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:select-mode',
    (ev) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode
      state.mode = (mode as 'all' | ListingMode) ?? 'all'
      state.detailId = ''
      if (state.view === 'iso' || state.view === 'saved') state.view = 'grid'
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:select-category',
    (ev) => {
      const category = (ev as CustomEvent<{ category?: string }>).detail
        ?.category
      state.category = (category as 'all' | ListingCategory) ?? 'all'
      state.detailId = ''
      if (state.view === 'saved') state.view = 'grid'
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:select-city',
    (ev) => {
      const city = (ev as CustomEvent<{ city?: string }>).detail?.city
      state.city = city ?? 'all'
      state.detailId = ''
      if (state.view === 'saved') state.view = 'grid'
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:select-fulfillment',
    (ev) => {
      const fulfillment = (ev as CustomEvent<{ fulfillment?: string }>).detail
        ?.fulfillment
      state.fulfillment = (fulfillment as 'all' | FulfillmentType) ?? 'all'
      state.detailId = ''
      if (state.view === 'saved') state.view = 'grid'
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:filter-by-value',
    (ev) => {
      state.belowTypicalOnly = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      state.detailId = ''
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:toggle-obo',
    (ev) => {
      state.oboOnly = Boolean(
        (ev as CustomEvent<{ checked?: boolean }>).detail?.checked
      )
      state.detailId = ''
      renderAll(root, state)
    },
    { signal }
  )
  document.addEventListener(
    'market:sort',
    (ev) => {
      const sort = (ev as CustomEvent<{ sort?: string }>).detail?.sort
      if (!sort) return
      state.sort = sort as SortMode
      renderAll(root, state, false)
    },
    { signal }
  )
  document.addEventListener(
    'market:change-currency',
    (ev) => {
      const currency = (ev as CustomEvent<{ currency?: string }>).detail
        ?.currency
      if (!currency) return
      state.currency = currency as CurrencyCode
      savePersisted(state)
      renderAll(root, state, false)
    },
    { signal }
  )
  document.addEventListener(
    'market:bag-fulfill',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ id?: string; fulfillment?: string }>
      ).detail
      if (!detail?.id || !detail.fulfillment) return
      state.bag = state.bag.map((b) =>
        b.listingId === detail.id
          ? { ...b, fulfillment: detail.fulfillment as FulfillmentType }
          : b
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
        payload.listings,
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
    },
    { signal }
  )

  renderAll(root, state, false)

  return () => {
    ac.abort()
    if (state.toastTimer) clearTimeout(state.toastTimer)
    if (activeMarket?.root === root) activeMarket = null
    delete root.dataset.mounted
  }
}

let cleanup: (() => void) | undefined
let mountedRoot: HTMLElement | null = null

function mount(): void {
  const nextRoot = document.getElementById('marketplace-root')
  if (!nextRoot) {
    cleanup?.()
    cleanup = undefined
    mountedRoot = null
    return
  }
  if (
    nextRoot === mountedRoot &&
    nextRoot.dataset.mounted === 'true'
  ) {
    return
  }
  cleanup?.()
  mountedRoot = nextRoot
  cleanup = initMarketplace()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true })
} else {
  mount()
}

if ('navigation' in window) {
  ;(
    window as unknown as { navigation: EventTarget }
  ).navigation.addEventListener('navigatesuccess', () => mount())
}
window.addEventListener('popstate', () => mount())
