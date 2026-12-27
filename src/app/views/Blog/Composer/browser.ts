import * as articleCss from '../Article/style.css'
import * as asideCss from '../Aside/style.css'
import {
  DEFAULT_COVER,
  DEFAULT_COVER_ALT,
  closeComposer,
  esc,
  getBlogRt,
  handleClick as parentHandleClick,
  openPost,
  renderBlockHtml,
  saveState,
  showToast
} from '../browser.ts'
import { countWords, estimateReadMin, slugify } from '../data.ts'
import type { BlogBlock, BlogCategory, BlogPost } from '../data.ts'

const PARA_SPLIT_RE = /\n{2,}/
const HEADING_PREFIX_RE = /^##\s+/
const QUOTE_PREFIX_RE = /^>\s+/
const LIST_LINE_RE = /^[-*]\s+/
const CODE_FENCE_RE = /^```([a-z0-9_-]*)\n([\s\S]*?)\n?```$/i
const TAG_SPLIT_RE = /[,\s#]+/

function parseDraftBlocks(raw: string): BlogBlock[] {
  const chunks = raw
    .trim()
    .split(PARA_SPLIT_RE)
    .map((c) => c.trim())
    .filter(Boolean)

  return chunks.map((chunk, i) => {
    const id = `blk-${i}`
    const fence = CODE_FENCE_RE.exec(chunk)
    if (fence) {
      return {
        id,
        type: 'code',
        lang: fence[1] || 'text',
        filename: fence[1] ? `snippet.${fence[1]}` : 'snippet',
        text: fence[2].trimEnd()
      }
    }
    if (HEADING_PREFIX_RE.test(chunk)) {
      return {
        id,
        type: 'h2',
        text: chunk.replace(HEADING_PREFIX_RE, '').trim()
      }
    }
    if (QUOTE_PREFIX_RE.test(chunk)) {
      return {
        id,
        type: 'quote',
        text: chunk.replace(QUOTE_PREFIX_RE, '').trim()
      }
    }
    const lines = chunk.split('\n').map((l) => l.trim())
    if (
      lines.length > 0 &&
      lines.every((l) => LIST_LINE_RE.test(l))
    ) {
      return {
        id,
        type: 'ul',
        items: lines.map((l) => l.replace(LIST_LINE_RE, '').trim())
      }
    }
    return { id, type: 'p', text: chunk }
  })
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function updateComposerStats(): void {
  const title =
    (
      document.getElementById(
        'blog-in-title'
      ) as HTMLInputElement | null
    )?.value ?? ''
  const body =
    (
      document.getElementById(
        'blog-in-body'
      ) as HTMLTextAreaElement | null
    )?.value ?? ''
  const el = document.getElementById('blog-composer-stats')
  if (!el) return
  const words = countWords(body)
  const mins = estimateReadMin(`${title} ${body}`)
  el.textContent = `${words} ${words === 1 ? 'word' : 'words'} · ${mins} min read`
}

function setComposerMode(mode: 'edit' | 'preview'): void {
  const editEl = document.getElementById('blog-composer-edit')
  const prevEl = document.getElementById('blog-composer-preview')
  for (const btn of document.querySelectorAll<HTMLButtonElement>(
    '[data-composer-mode]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.composerMode === mode ? 'true' : 'false'
    )
  }
  if (editEl) editEl.hidden = mode !== 'edit'
  if (prevEl) prevEl.hidden = mode !== 'preview'
  if (mode === 'preview' && prevEl) {
    const title =
      (
        document.getElementById(
          'blog-in-title'
        ) as HTMLInputElement | null
      )?.value.trim() || 'Untitled post'
    const excerpt =
      (
        document.getElementById(
          'blog-in-excerpt'
        ) as HTMLInputElement | null
      )?.value.trim() ?? ''
    const raw =
      (
        document.getElementById(
          'blog-in-body'
        ) as HTMLTextAreaElement | null
      )?.value ?? ''
    const blocks = parseDraftBlocks(raw)
    const bodyHtml =
      blocks.length > 0
        ? blocks.map(renderBlockHtml).join('')
        : `<p class='${asideCss.asideEmpty}'>Write a paragraph to preview your post.</p>`
    prevEl.innerHTML = `<div class='${articleCss.artHeader}'><h1 class='${articleCss.artTitle}'>${esc(title)}</h1>${excerpt ? `<p class='${articleCss.artSub}'>${esc(excerpt)}</p>` : ''}</div><div class='${articleCss.prose}'>${bodyHtml}</div>`
  }
}

export function openComposer(): void {
  const modal = document.getElementById('blog-composer-modal')
  if (!modal) return
  modal.hidden = false
  setComposerMode('edit')
  updateComposerStats()
  window.requestAnimationFrame(() =>
    document.getElementById('blog-in-title')?.focus()
  )
}

export function hideComposer(): void {
  closeComposer()
}

export function handleClick(ev: Event): void {
  parentHandleClick(ev)
}

export function dismissComposer(ev: Event): void {
  if (ev.target === ev.currentTarget) {
    closeComposer()
  }
}

export function switchComposerMode(ev: Event): void {
  const btn = ev.currentTarget as HTMLElement | null
  const mode = btn?.dataset.composerMode

  if (mode) {
    setComposerMode(mode === 'preview' ? 'preview' : 'edit')
  }
}

export function chooseCover(ev: Event): void {
  const rt = getBlogRt()
  const coverBtn = ev.currentTarget as HTMLElement | null

  if (!rt || !coverBtn?.dataset.coverUrl) {
    return
  }

  rt.selectedCoverUrl = coverBtn.dataset.coverUrl
  rt.selectedCoverAlt = coverBtn.dataset.coverAlt || DEFAULT_COVER_ALT

  for (const el of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-cover-url]'
  )) {
    el.setAttribute('aria-pressed', el === coverBtn ? 'true' : 'false')
  }
}

export function refreshComposerStats(): void {
  updateComposerStats()
}

export function publishPost(ev: Event): void {
  ev.preventDefault()
  const rt = getBlogRt()
  const form = ev.currentTarget as HTMLFormElement | null

  if (!rt || !form) {
    return
  }

  const title =
    (
      document.getElementById(
        'blog-in-title'
      ) as HTMLInputElement | null
    )?.value.trim() ?? ''
  const excerpt =
    (
      document.getElementById(
        'blog-in-excerpt'
      ) as HTMLInputElement | null
    )?.value.trim() ?? ''
  const category = ((
    document.getElementById(
      'blog-in-category'
    ) as HTMLSelectElement | null
  )?.value ?? 'Engineering') as BlogCategory
  const seriesId =
    (
      document.getElementById(
        'blog-in-series'
      ) as HTMLSelectElement | null
    )?.value || undefined
  const tagsRaw =
    (
      document.getElementById(
        'blog-in-tags'
      ) as HTMLInputElement | null
    )?.value ?? ''
  const bodyRaw =
    (
      document.getElementById(
        'blog-in-body'
      ) as HTMLTextAreaElement | null
    )?.value ?? ''

  if (!title || !excerpt || !bodyRaw.trim()) {
    return
  }

  const tags = Array.from(
    new Set(
      tagsRaw
        .toLowerCase()
        .split(TAG_SPLIT_RE)
        .map((t) => t.trim())
        .filter(Boolean)
    )
  )
  const blocks = parseDraftBlocks(bodyRaw)
  const newId = `b-${Date.now()}`
  const series = seriesId
    ? rt.series.find((s) => s.id === seriesId)
    : undefined
  const newPost: BlogPost = {
    id: newId,
    slug: `${slugify(title)}-${String(Date.now()).slice(-4)}`,
    title,
    excerpt,
    category,
    authorId: rt.currentUserId,
    date: formatToday(),
    publishedAt: Math.floor(Date.now() / 1000),
    readMin: estimateReadMin(`${title} ${excerpt} ${bodyRaw}`),
    seriesId,
    seriesPart: series ? series.postIds.length + 1 : undefined,
    image: rt.selectedCoverUrl || DEFAULT_COVER,
    alt: rt.selectedCoverAlt || DEFAULT_COVER_ALT,
    tags,
    saved: false,
    likes: 0,
    blocks:
      blocks.length > 0
        ? blocks
        : [{ id: 'blk-0', type: 'p', text: bodyRaw.trim() }],
    comments: [],
    userCreated: true
  }

  if (series) {
    series.postIds.push(newId)
  }

  rt.state.posts.unshift(newPost)
  saveState(rt.state)
  form.reset()
  closeComposer()
  openPost(rt, newId)
  showToast(rt, 'Post published')
}
