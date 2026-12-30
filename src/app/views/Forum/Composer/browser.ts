export function quoteInComposer(
  author: string,
  excerpt: string
): void {
  const banner = document.getElementById('fr-quote-banner')
  const label = document.getElementById('fr-quote-label')
  const input = document.getElementById('fr-reply-input')

  if (banner) {
    banner.hidden = false
  }

  if (label && author) {
    label.textContent = `Quoting ${author}`
  }

  if (input instanceof HTMLTextAreaElement) {
    if (excerpt) {
      input.value = `> ${excerpt}\n\n${input.value}`
    }

    input.scrollIntoView({ behavior: 'smooth', block: 'center' })
    input.focus()
  }
}

export function focusComposer(prefix?: string): void {
  const input = document.getElementById('fr-reply-input')

  if (!(input instanceof HTMLTextAreaElement)) {
    return
  }

  if (prefix && !input.value.startsWith(prefix)) {
    input.value = `${prefix}${input.value}`
  }

  input.scrollIntoView({ behavior: 'smooth', block: 'center' })
  input.focus()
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

export function handleComposerKeydown(event: Event): void {
  if (!(event instanceof KeyboardEvent)) {
    return
  }

  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    const form = (event.currentTarget as HTMLElement | null)?.closest(
      'form'
    )
    if (form instanceof HTMLFormElement) {
      form.requestSubmit()
    }
  }
}

export function setupComposer(): () => void {
  const onFocus = (event: Event) => {
    const detail = (event as CustomEvent<{ prefix?: string }>).detail
    focusComposer(detail?.prefix)
  }

  const onQuote = (event: Event) => {
    const detail = (
      event as CustomEvent<{ author?: string; excerpt?: string }>
    ).detail
    quoteInComposer(detail?.author ?? 'member', detail?.excerpt ?? '')
  }

  document.addEventListener('forum:focus-composer', onFocus)
  document.addEventListener('forum:quote-in-composer', onQuote)

  return () => {
    document.removeEventListener('forum:focus-composer', onFocus)
    document.removeEventListener('forum:quote-in-composer', onQuote)
  }
}
