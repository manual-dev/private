const LINE_SPLIT_RE = /\r?\n/

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function renderPreviewNodes(container: HTMLElement, text: string): void {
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

export function applyMarkdownTool(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const input = document.getElementById('fr-reply-input')

  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  const wrap = btn.dataset.mdWrap
  const prefix = btn.dataset.mdPrefix
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? input.value.length
  const selected = input.value.slice(start, end)

  if (wrap) {
    const next = `${input.value.slice(0, start)}${wrap}${selected || 'text'}${wrap}${input.value.slice(end)}`
    input.value = next
    input.focus()
    input.setSelectionRange(
      start + wrap.length,
      start + wrap.length + (selected || 'text').length
    )
    return
  }

  if (prefix) {
    const next = `${input.value.slice(0, start)}${prefix}${selected}${input.value.slice(end)}`
    input.value = next
    input.focus()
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
    for (const tab of tabs.querySelectorAll<HTMLElement>('[data-comp-mode]')) {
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

export function dismissQuote(): void {
  const banner = document.getElementById('fr-quote-banner')
  const label = document.getElementById('fr-quote-label')

  if (banner) {
    banner.hidden = true
  }

  if (label) {
    label.textContent = 'Quoting'
  }
}

export function submitReply(): void {
  const input = document.getElementById('fr-reply-input')

  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  const body = input.value.trim()

  if (!body) {
    input.focus()
    return
  }

  const template = document.getElementById('fr-reply-draft-template')

  if (template instanceof HTMLTemplateElement) {
    const container = document.getElementById('fr-replies-container')
    const clone = template.content.cloneNode(true)

    if (clone instanceof DocumentFragment && container) {
      const prose = clone.querySelector('[data-draft-prose]')

      if (prose) {
        for (const line of body.split(LINE_SPLIT_RE)) {
          if (!line.trim()) {
            continue
          }

          const p = document.createElement('p')
          p.textContent = line
          prose.append(p)
        }
      }

      container.append(clone)
    }
  }

  input.value = ''
  dismissQuote()
  showToast('Reply posted')
}

export function handleComposerKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    submitReply()
  }
}

export function setupComposer(): () => void {
  const onQuote = (event: Event) => {
    const detail = (event as CustomEvent<{ author?: string; excerpt?: string }>)
      .detail
    const banner = document.getElementById('fr-quote-banner')
    const label = document.getElementById('fr-quote-label')
    const input = document.getElementById('fr-reply-input')

    if (banner) {
      banner.hidden = false
    }

    if (label && detail?.author) {
      label.textContent = `Quoting ${detail.author}`
    }

    if (input instanceof HTMLTextAreaElement) {
      if (detail?.excerpt) {
        input.value = `> ${detail.excerpt}\n\n${input.value}`
      }

      input.scrollIntoView({ behavior: 'smooth', block: 'center' })
      input.focus()
    }
  }

  const onFocus = (event: Event) => {
    const detail = (event as CustomEvent<{ prefix?: string }>).detail
    const input = document.getElementById('fr-reply-input')

    if (!(input instanceof HTMLTextAreaElement)) {
      return
    }

    if (detail?.prefix && !input.value.startsWith(detail.prefix)) {
      input.value = `${detail.prefix}${input.value}`
    }

    input.scrollIntoView({ behavior: 'smooth', block: 'center' })
    input.focus()
  }

  document.addEventListener('forum:quote-reply', onQuote)
  document.addEventListener('forum:focus-composer', onFocus)

  return () => {
    document.removeEventListener('forum:quote-reply', onQuote)
    document.removeEventListener('forum:focus-composer', onFocus)
  }
}
