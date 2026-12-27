function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

export function submitThreadReply(event: Event): void {
  event.preventDefault()
  const form = event.currentTarget

  if (!(form instanceof HTMLFormElement)) {
    return
  }

  const input = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input[type="text"], textarea'
  )
  const text = input?.value.trim() ?? ''

  if (!text) {
    return
  }

  const template = document.getElementById('ch-thread-reply-template')
  const list = document.getElementById('ch-thread-replies')

  if (template instanceof HTMLTemplateElement && list) {
    const clone = template.content.cloneNode(true)

    if (clone instanceof DocumentFragment) {
      const body = clone.querySelector('[data-reply-body]')

      if (body) {
        body.textContent = text
      }

      list.append(clone)
    }
  }

  form.reset()
  showToast('Reply added to thread')
}

export function jumpToMessage(event: Event): void {
  const btn = event.currentTarget

  if (!(btn instanceof HTMLElement)) {
    return
  }

  const msgId = btn.dataset.jumpMsg

  if (!msgId) {
    return
  }

  const target = document.querySelector<HTMLElement>(`[data-msg-id="${msgId}"]`)
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
