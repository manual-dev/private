import confetti from 'canvas-confetti'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()

export function renderPreview(event: Event): void {
  const input = event.currentTarget as HTMLTextAreaElement
  const preview = input.nextElementSibling

  if (preview) {
    preview.innerHTML = md.render(input.value)
  }
}

export function party(): void {
  confetti()
  document.documentElement.dataset.party = 'ready'
}
