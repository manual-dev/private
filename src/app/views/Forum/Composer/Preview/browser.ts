const LINE_SPLIT_RE = /\r?\n/

function renderPreviewNodes(
  container: HTMLElement,
  text: string
): void {
  const trimmed = text.trim()
  container.replaceChildren()

  if (!trimmed) {
    const empty = document.createElement('p')
    const em = document.createElement('em')
    em.textContent = 'Nothing to preview yet.'
    empty.append(em)
    container.append(empty)
    return
  }

  for (const line of trimmed.split(LINE_SPLIT_RE)) {
    if (!line.trim()) {
      continue
    }

    const el = line.startsWith('> ')
      ? document.createElement('blockquote')
      : document.createElement('p')
    el.textContent = line.startsWith('> ') ? line.slice(2) : line
    container.append(el)
  }
}

export function switchMode(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLButtonElement)) {
    return
  }

  const mode = btn.dataset.compMode ?? 'write'
  const tabs = btn.parentElement

  if (tabs) {
    for (const tab of tabs.querySelectorAll<HTMLElement>(
      '[data-comp-mode]'
    )) {
      if (tab === btn) {
        tab.dataset.active = 'true'
      } else {
        delete tab.dataset.active
      }
    }
  }

  const input = document.getElementById('fr-reply-input')
  const preview = document.getElementById('fr-reply-preview')

  if (!(input instanceof HTMLTextAreaElement) || !preview) {
    return
  }

  const isPreview = mode === 'preview'
  input.hidden = isPreview
  preview.hidden = !isPreview

  if (isPreview) {
    renderPreviewNodes(preview, input.value)
  }
}
