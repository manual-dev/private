const WORD_SPLIT = /\s+/

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function renderPreviewHtml(body: string): string {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const parts: string[] = []
  let i = 0

  while (i < lines.length) {
    const trimmed = (lines[i] ?? '').trim()
    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !(lines[i] ?? '').trim().startsWith('```')) {
        codeLines.push(escapeHtml(lines[i] ?? ''))
        i += 1
      }
      i += 1
      parts.push(`<pre><code>${codeLines.join('\n')}</code></pre>`)
      continue
    }

    if (trimmed.startsWith('## ')) {
      parts.push(`<h2>${escapeHtml(trimmed.slice(3).trim())}</h2>`)
      i += 1
      continue
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('> ')) {
        quoteLines.push(escapeHtml((lines[i] ?? '').trim().slice(2).trim()))
        i += 1
      }
      parts.push(`<blockquote>${quoteLines.join(' ')}</blockquote>`)
      continue
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('- ')) {
        items.push(`<li>${escapeHtml((lines[i] ?? '').trim().slice(2).trim())}</li>`)
        i += 1
      }
      parts.push(`<ul>${items.join('')}</ul>`)
      continue
    }

    const paraLines: string[] = []
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim()
      if (
        !cur ||
        cur.startsWith('```') ||
        cur.startsWith('## ') ||
        cur.startsWith('> ') ||
        cur.startsWith('- ')
      ) {
        break
      }
      paraLines.push(escapeHtml(cur))
      i += 1
    }
    parts.push(`<p>${paraLines.join(' ')}</p>`)
  }

  return parts.join('') || '<p>Nothing to preview yet.</p>'
}

export function openComposer(): void {
  const modal = document.getElementById('blog-composer-modal')
  if (!modal) {
    return
  }
  modal.hidden = false
  setComposerModeByName('edit')
  updateComposerStats()
  const titleInput = document.getElementById('blog-in-title')
  if (titleInput instanceof HTMLInputElement) {
    titleInput.focus()
  }
}

export function hideComposer(): void {
  const modal = document.getElementById('blog-composer-modal')
  if (modal) {
    modal.hidden = true
  }
}

export function dismissComposer(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    hideComposer()
  }
}

function setComposerModeByName(mode: string): void {
  const editPane = document.getElementById('blog-composer-edit')
  const previewPane = document.getElementById('blog-composer-preview')
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '[data-composer-mode]'
  )

  for (const btn of buttons) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.composerMode === mode ? 'true' : 'false'
    )
  }

  if (mode === 'preview') {
    const titleEl = document.getElementById('blog-in-title')
    const bodyEl = document.getElementById('blog-in-body')
    const title = titleEl instanceof HTMLInputElement ? titleEl.value.trim() : ''
    const body = bodyEl instanceof HTMLTextAreaElement ? bodyEl.value : ''
    if (editPane) {
      editPane.hidden = true
      editPane.style.display = 'none'
    }
    if (previewPane) {
      const heading = title ? `<h1>${escapeHtml(title)}</h1>` : ''
      previewPane.innerHTML = `${heading}${renderPreviewHtml(body)}`
      previewPane.hidden = false
    }
  } else {
    if (editPane) {
      editPane.hidden = false
      editPane.style.display = 'contents'
    }
    if (previewPane) {
      previewPane.hidden = true
    }
  }
}

export function setComposerMode(ev: Event): void {
  const btn = ev.currentTarget
  if (!(btn instanceof HTMLButtonElement)) {
    return
  }
  const mode = btn.dataset.composerMode ?? 'edit'
  setComposerModeByName(mode)
}

export function selectCover(ev: Event): void {
  const target = ev.currentTarget
  if (!(target instanceof HTMLButtonElement)) {
    return
  }
  const url = target.dataset.coverUrl ?? ''
  const alt = target.dataset.coverAlt ?? ''
  const urlInput = document.getElementById('blog-in-cover-url')
  const altInput = document.getElementById('blog-in-cover-alt')
  if (urlInput instanceof HTMLInputElement) {
    urlInput.value = url
  }
  if (altInput instanceof HTMLInputElement) {
    altInput.value = alt
  }
  const picks = document.querySelectorAll<HTMLButtonElement>('[data-cover-url]')
  for (const pick of picks) {
    pick.setAttribute('aria-pressed', pick === target ? 'true' : 'false')
  }
}

export function updateComposerStats(): void {
  const bodyEl = document.getElementById('blog-in-body')
  const statsEl = document.getElementById('blog-composer-stats')
  if (!statsEl) {
    return
  }
  const text = bodyEl instanceof HTMLTextAreaElement ? bodyEl.value.trim() : ''
  const words = text ? text.split(WORD_SPLIT).filter(Boolean).length : 0
  const mins = Math.max(1, Math.round(words / 200))
  statsEl.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${mins} min read`
}

export function setupComposer(_ev: Event): () => void {
  const controller = new AbortController()
  const { signal } = controller

  document.addEventListener(
    'blog:open-composer',
    () => {
      openComposer()
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape') {
        const modal = document.getElementById('blog-composer-modal')
        if (modal && !modal.hidden) {
          hideComposer()
        }
      }
    },
    { signal }
  )

  return () => {
    controller.abort()
  }
}
