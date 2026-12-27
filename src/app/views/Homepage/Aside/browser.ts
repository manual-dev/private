import { showShellToast } from '../../Shell/browser.ts'
import {
  handleSavedList as parentHandleSavedList,
  openMemberCard as parentOpenMemberCard
} from '../browser.ts'
import * as css from './style.css'

const DONE_KEY = 'tempo_home_done_v1'

let doneIds = new Set<string>()

function loadArray(key: string, fallback: string[]): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null')

    if (Array.isArray(raw)) {
      return new Set(raw)
    }
  } catch {}

  return new Set(fallback)
}

function saveArray(key: string, set: Set<string>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
  } catch {}
}

function syncCatchupUI(): void {
  const catchupBadge = document.getElementById('home-catchup-badge')
  const catchupEmpty = document.getElementById('home-catchup-empty')
  let remaining = 0

  for (const el of document.querySelectorAll<HTMLElement>(
    `.${css.catchupItem}`
  )) {
    const isDone = doneIds.has(el.dataset.catchupId || '')

    el.hidden = isDone

    if (!isDone) {
      remaining++
    }
  }

  if (catchupBadge) {
    catchupBadge.textContent = String(remaining)
    catchupBadge.classList.toggle(css.muted, remaining === 0)
  }

  if (catchupEmpty) {
    catchupEmpty.hidden = remaining > 0
  }
}

export function selectAsideTab(event: Event): void {
  const btn = event.currentTarget as HTMLButtonElement
  const tab = btn.dataset.asideTab
  const catchupPanel = document.getElementById('ha-panel-catchup')
  const savedPanel = document.getElementById('ha-panel-saved')

  for (const b of document.querySelectorAll<HTMLButtonElement>(
    '[data-aside-tab]'
  )) {
    if (b === btn) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  }

  if (catchupPanel) {
    catchupPanel.hidden = tab !== 'catchup'
  }

  if (savedPanel) {
    savedPanel.hidden = tab !== 'saved'
  }
}

export function clearCatchup(): void {
  for (const el of document.querySelectorAll<HTMLElement>(
    `.${css.catchupItem}`
  )) {
    if (el.dataset.catchupId) {
      doneIds.add(el.dataset.catchupId)
    }
  }

  saveArray(DONE_KEY, doneIds)
  syncCatchupUI()
  showShellToast('All caught up')
}

export function markCatchupDone(event: Event): void {
  const btn = event.currentTarget as HTMLElement
  const id = btn.dataset.doneCatchup

  if (!id) {
    return
  }

  doneIds.add(id)
  saveArray(DONE_KEY, doneIds)
  syncCatchupUI()
  showShellToast('Marked done')
}

export function closeDrawers(): void {
  document.dispatchEvent(new CustomEvent('window:close-drawers'))
}

export function handleSavedList(event: Event): void {
  parentHandleSavedList(event)
}

export function openMemberCard(event: Event): void {
  parentOpenMemberCard(event)
}

doneIds = loadArray(DONE_KEY, [])
syncCatchupUI()
