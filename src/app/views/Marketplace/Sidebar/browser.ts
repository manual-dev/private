import * as catalogCss from '../Catalog/style.css'
import * as marketCss from '../style.css'
import {
  activeMarket,
  el,
  findItem,
  openBag as parentOpenBag,
  renderAll,
  renderPalette,
  resetFilters as parentResetFilters,
  secondaryMetaLabel
} from '../browser.ts'
import {
  LISTING_IMAGES,
  assessPrice,
  escapeHtml,
  formatListingPrice
} from '../data.ts'
import type {
  FulfillmentType,
  Listing,
  ListingCategory,
  ListingMode,
  MarketView
} from '../data.ts'

export function openPalette(): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const pal = el(root, 'mk-palette')
  const input = el<HTMLInputElement>(root, 'mk-pal-input')
  if (pal && input) {
    pal.hidden = false
    input.value = ''
    state.palIdx = 0
    renderPalette(root, state)
    input.focus()
  }
}

export function openView(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.view = (btn?.dataset.openView as MarketView) ?? 'grid'
  state.detailId = ''
  renderAll(root, state)
}

export function selectMode(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.mode = (btn?.dataset.mode as 'all' | ListingMode) ?? 'all'
  state.detailId = ''
  if (state.view === 'iso' || state.view === 'saved') {
    state.view = 'grid'
  }
  renderAll(root, state)
}

export function selectCategory(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.category =
    (btn?.dataset.category as 'all' | ListingCategory) ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function selectCity(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.city = btn?.dataset.city ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function selectFulfillment(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const btn = ev.currentTarget as HTMLElement | null
  state.fulfillment =
    (btn?.dataset.fulfillment as 'all' | FulfillmentType) ?? 'all'
  state.detailId = ''
  if (state.view === 'saved') state.view = 'grid'
  renderAll(root, state)
}

export function filterByValue(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  state.belowTypicalOnly = Boolean(
    (ev.currentTarget as HTMLInputElement | null)?.checked
  )
  state.detailId = ''
  renderAll(root, state)
}

export function toggleOboFilter(ev: Event): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  state.oboOnly = Boolean(
    (ev.currentTarget as HTMLInputElement | null)?.checked
  )
  state.detailId = ''
  renderAll(root, state)
}

export function openCompare(): void {
  if (!activeMarket) return
  const { root, state } = activeMarket
  const modal = el(root, 'mk-compare-modal')
  const body = el(root, 'mk-compare-body')
  if (!modal || !body) return
  const items = state.compareIds
    .map((id) => findItem(state, id))
    .filter((x): x is Listing => Boolean(x))
  if (items.length < 2) return

  body.innerHTML = `
    <div class='${marketCss.compareGrid}'>
      ${items
        .map((item) => {
          const assess = assessPrice(item, state.currency)
          return `
          <div class='${marketCss.cmpCol}'>
            <img src='${escapeHtml(item.images[0] ?? LISTING_IMAGES.deskBox)}' alt='${escapeHtml(item.title)}' referrerpolicy='no-referrer' />
            <h3>${escapeHtml(item.title)}</h3>
            <div class='${marketCss.cmpRow}'><small>Price</small><strong>${escapeHtml(formatListingPrice(item, state.currency))}</strong>${assess.label ? ` · <span class='${assess.tone === 'good' ? catalogCss.toneGood : ''}'>${escapeHtml(assess.label)}</span>` : ''}</div>
            <div class='${marketCss.cmpRow}'><small>Condition</small>${escapeHtml(secondaryMetaLabel(item))}</div>
            <div class='${marketCss.cmpRow}'><small>Honest flaws</small>${escapeHtml(item.flaws)}</div>
            <div class='${marketCss.cmpRow}'><small>Included</small>${escapeHtml(item.included.join(', '))}</div>
            <div class='${marketCss.cmpRow}'><small>Fulfillment</small>${escapeHtml(item.city ? `${item.city} · ${item.fulfillment.join(' / ')}` : 'Instant digital')}</div>
          </div>
        `
        })
        .join('')}
    </div>
  `
  modal.hidden = false
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function openBag(): void {
  parentOpenBag()
}

export function resetFilters(): void {
  parentResetFilters()
}
