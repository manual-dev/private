import {
  DEFAULT_COVER,
  DEFAULT_COVER_ALT,
  TAG_SPLIT_RE,
  closeComposer,
  formatToday,
  getBlogRt,
  handleClick as parentHandleClick,
  openPost,
  parseDraftBlocks,
  saveState,
  setComposerMode,
  showToast,
  updateComposerStats
} from '../browser.ts'
import { estimateReadMin, slugify } from '../data.ts'
import type { BlogCategory, BlogPost } from '../data.ts'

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
