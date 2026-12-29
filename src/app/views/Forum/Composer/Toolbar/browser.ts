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
    input.value = `${input.value.slice(0, start)}${wrap}${selected || 'text'}${wrap}${input.value.slice(end)}`
    input.focus()
    input.setSelectionRange(
      start + wrap.length,
      start + wrap.length + (selected || 'text').length
    )
    return
  }

  if (prefix) {
    input.value = `${input.value.slice(0, start)}${prefix}${selected}${input.value.slice(end)}`
    input.focus()
  }
}
