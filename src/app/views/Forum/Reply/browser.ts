import { showShellToast } from '../../Shell/browser.ts'
import { focusComposer, quoteInComposer } from '../Composer/browser.ts'
import { openReactionPickerPopover } from '../Overlays/browser.ts'

const COPY_RESET_MS = 1400

export function toggleCollapse(event: Event): void {
  const trigger = event.currentTarget

  if (!(trigger instanceof HTMLElement)) {
    return
  }

  const node = trigger.closest<HTMLElement>('[data-node]')

  if (!node) {
    return
  }

  const isParentTrigger =
    trigger.hasAttribute('data-elbow') || trigger.hasAttribute('data-trunk')
  const target = isParentTrigger
    ? node.parentElement?.closest<HTMLElement>('[data-node]') ?? node
    : node

  target.dataset.collapsed =
    target.dataset.collapsed === 'true' ? 'false' : 'true'
}

export function collapseAll(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const container = document.getElementById('fr-replies-container')

  if (!container) {
    return
  }

  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>('[data-has-children="true"]')
  )
  const shouldCollapse = btn.dataset.collapsedAll !== 'true'

  for (const node of nodes) {
    node.dataset.collapsed = shouldCollapse ? 'true' : 'false'
  }

  btn.dataset.collapsedAll = String(shouldCollapse)
  btn.textContent = shouldCollapse ? 'Expand all' : 'Collapse all'
}

export function openReactionPicker(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const replyId = btn.dataset.replyId ?? ''
  if (replyId) {
    openReactionPickerPopover(btn, 'reply', replyId)
  }
}

export function quoteReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ?? 'member'
  const excerpt =
    node?.querySelector('p')?.textContent?.trim().slice(0, 140) ?? ''

  quoteInComposer(author, excerpt)
}

export function inlineReply(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const node = btn.closest<HTMLElement>('[data-node]')
  const author =
    node?.querySelector('[data-author-name]')?.textContent?.trim() ?? 'member'

  focusComposer(`@${author.toLowerCase().replaceAll(' ', '')} `)
}

export function copyCode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const wrap = btn.closest('[data-code-wrap]')
  const code = wrap?.querySelector('code')?.textContent ?? ''

  if (navigator.clipboard?.writeText && code) {
    void navigator.clipboard.writeText(code).catch(() => {})
  }

  const prev = btn.textContent
  btn.textContent = 'Copied'
  showShellToast('Snippet copied')

  window.setTimeout(() => {
    btn.textContent = prev || 'Copy'
  }, COPY_RESET_MS)
}
