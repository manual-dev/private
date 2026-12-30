const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const WORD_CHAR_RE = /[a-z0-9]/i
const WORD_SPLIT_RE = /\s+/

function countWords(markdown: string): number {
  const cleaned = markdown
    .replace(CODE_BLOCK_RE, ' ')
    .replace(WIKI_LINK_RE, '$1')
    .trim()
  if (!cleaned) {
    return 0
  }
  return cleaned
    .split(WORD_SPLIT_RE)
    .filter((tok) => WORD_CHAR_RE.test(tok)).length
}

function estimateReadMin(markdown: string): number {
  return Math.max(1, Math.ceil(countWords(markdown) / 220))
}

const INSERT_SNIPPETS: Record<string, string> = {
  callout: '\n> [!NOTE]\n> Key detail here.\n',
  check: '\n- [ ] First step\n- [ ] Second step\n',
  table: '\n| Column | Detail |\n| --- | --- |\n| Item | Value |\n'
}

function getEditorEls(): {
  titleEl: HTMLInputElement | null
  bodyEl: HTMLTextAreaElement | null
} {
  const titleEl = document.getElementById('wk-ed-title')
  const bodyEl = document.getElementById('wk-ed-body')
  return {
    titleEl: titleEl instanceof HTMLInputElement ? titleEl : null,
    bodyEl: bodyEl instanceof HTMLTextAreaElement ? bodyEl : null
  }
}

export function syncEditorStats(): void {
  const { titleEl, bodyEl } = getEditorEls()
  const statsEl = document.getElementById('wk-ed-stats')
  const stateEl = document.getElementById('wk-ed-state')
  const prevTitle = document.getElementById('wk-ed-prev-title')
  const body = bodyEl?.value ?? ''

  if (titleEl && prevTitle) {
    prevTitle.textContent = titleEl.value
  }
  if (statsEl) {
    const words = countWords(body)
    const min = estimateReadMin(body)
    statsEl.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${min} min read`
  }
  if (stateEl && titleEl && bodyEl) {
    const dirty =
      titleEl.value !== (titleEl.dataset.initial ?? '') ||
      bodyEl.value !== (bodyEl.dataset.initial ?? '')
    stateEl.textContent = dirty
      ? 'Unsaved changes'
      : 'Ready to save revision'
  }
}

function replaceSelection(
  textarea: HTMLTextAreaElement,
  nextText: string,
  selectStart: number,
  selectEnd: number
): void {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  textarea.setRangeText(nextText, start, end, 'end')
  textarea.focus()
  textarea.setSelectionRange(selectStart, selectEnd)
  syncEditorStats()
}

export function applyMdWrap(ev: Event): void {
  const { bodyEl } = getEditorEls()
  const btn = ev.currentTarget as HTMLElement | null
  const wrap = btn?.dataset.mdWrap ?? ''
  if (!bodyEl || !wrap) {
    return
  }
  const start = bodyEl.selectionStart
  const end = bodyEl.selectionEnd
  const selected = bodyEl.value.slice(start, end) || 'text'
  const text = `${wrap}${selected}${wrap}`
  replaceSelection(
    bodyEl,
    text,
    start + wrap.length,
    start + wrap.length + selected.length
  )
}

export function applyMdLine(ev: Event): void {
  const { bodyEl } = getEditorEls()
  const btn = ev.currentTarget as HTMLElement | null
  const prefix = btn?.dataset.mdLine ?? ''
  if (!bodyEl || !prefix) {
    return
  }
  const start = bodyEl.selectionStart
  const val = bodyEl.value
  const lineStart = val.lastIndexOf('\n', Math.max(0, start - 1)) + 1
  bodyEl.setRangeText(prefix, lineStart, lineStart, 'end')
  bodyEl.focus()
  bodyEl.setSelectionRange(
    start + prefix.length,
    start + prefix.length
  )
  syncEditorStats()
}

export function applyMdInsert(ev: Event): void {
  const { bodyEl } = getEditorEls()
  const btn = ev.currentTarget as HTMLElement | null
  const kind = btn?.dataset.mdInsert ?? ''
  const snippet = INSERT_SNIPPETS[kind]
  if (!bodyEl || !snippet) {
    return
  }
  const start = bodyEl.selectionStart
  replaceSelection(
    bodyEl,
    snippet,
    start + snippet.length,
    start + snippet.length
  )
}

export function insertWikiLink(): void {
  const { bodyEl } = getEditorEls()
  if (!bodyEl) {
    return
  }
  const start = bodyEl.selectionStart
  const end = bodyEl.selectionEnd
  const selected = bodyEl.value.slice(start, end) || 'Page Title'
  replaceSelection(
    bodyEl,
    `[[${selected}]]`,
    start + 2,
    start + 2 + selected.length
  )
}

export function revertEditor(): void {
  const { titleEl, bodyEl } = getEditorEls()
  if (titleEl) {
    titleEl.value = titleEl.dataset.initial ?? ''
  }
  if (bodyEl) {
    bodyEl.value = bodyEl.dataset.initial ?? ''
  }
  syncEditorStats()
}

export function selectEditorPane(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const pane = btn?.dataset.editorPane ?? 'split'
  const grid = document.getElementById('wk-ed-grid')
  if (grid) {
    grid.dataset.pane = pane
  }
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '[data-editor-pane]'
  )
  for (const entry of buttons) {
    entry.setAttribute(
      'aria-pressed',
      entry === btn ? 'true' : 'false'
    )
  }
}

export function showCommitModal(): void {
  const { titleEl, bodyEl } = getEditorEls()
  document.dispatchEvent(
    new CustomEvent('wiki:open-commit', {
      detail: {
        title: titleEl?.value ?? '',
        body: bodyEl?.value ?? ''
      }
    })
  )
}
