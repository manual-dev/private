import * as articleCss from './Article/style.css'
import * as asideCss from './Aside/style.css'
import * as heroCss from './Hero/style.css'
import * as postCardCss from './PostCard/style.css'
import * as css from './style.css'
import {
  countWords,
  estimateReadMin,
  filterPosts,
  getAdjacentPosts,
  getRelatedPosts,
  getSeriesStats,
  getTagCounts,
  slugify,
  sortPosts
} from './data.ts'

import type {
  BlogAuthor,
  BlogBlock,
  BlogCategory,
  BlogComment,
  BlogFilter,
  BlogInitialPayload,
  BlogLayout,
  BlogPost,
  BlogSeries,
  BlogSort
} from './data.ts'

const STORAGE_KEY = 'blog_state_v1'
const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84'
const DEFAULT_COVER_ALT =
  'Warm sunlit studio interior with timber shadows'

interface BlogPersistedState {
  posts: BlogPost[]
  likedPostIds: string[]
  likedCommentIds: string[]
  layout: BlogLayout
}

interface BlogRuntime {
  root: HTMLElement
  currentUserId: string
  authors: Record<string, BlogAuthor>
  series: BlogSeries[]
  state: BlogPersistedState
  view: 'index' | 'article'
  activePostId: string | null
  filter: BlogFilter
  sort: BlogSort
  query: string
  activeTag: string | null
  activeSeriesId: string | null
  activeAuthorId: string | null
  selectedCoverUrl: string
  selectedCoverAlt: string
  toastTimer: number | null
  scrollRaf: number | null
  signal: AbortSignal
}

type BlogRoot = HTMLElement & { __blogRt?: BlogRuntime }

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function loadPayload(root: HTMLElement): BlogInitialPayload | null {
  const raw = root.dataset.init
  if (!raw) return null
  try {
    return JSON.parse(raw) as BlogInitialPayload
  } catch {
    return null
  }
}

function loadState(seedPosts: BlogPost[]): BlogPersistedState {
  const fallback: BlogPersistedState = {
    posts: seedPosts.map((p) => ({
      ...p,
      tags: p.tags.slice(),
      blocks: p.blocks.slice(),
      comments: p.comments.map((c) => ({ ...c }))
    })),
    likedPostIds: [],
    likedCommentIds: [],
    layout: 'list'
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<BlogPersistedState>
    if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
      return fallback
    }
    return {
      posts: parsed.posts,
      likedPostIds: Array.isArray(parsed.likedPostIds)
        ? parsed.likedPostIds
        : [],
      likedCommentIds: Array.isArray(parsed.likedCommentIds)
        ? parsed.likedCommentIds
        : [],
      layout: parsed.layout === 'grid' ? 'grid' : 'list'
    }
  } catch {
    return fallback
  }
}

function saveState(state: BlogPersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

function renderBlockHtml(block: BlogBlock): string {
  switch (block.type) {
    case 'p':
      return `<p>${esc(block.text)}</p>`
    case 'h2':
      return `<h2 id='sec-${esc(block.id)}'>${esc(block.text)}</h2>`
    case 'quote': {
      const cite = block.cite ? `<cite>${esc(block.cite)}</cite>` : ''
      return `<blockquote>${esc(block.text)}${cite}</blockquote>`
    }
    case 'ul':
      return `<ul>${block.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
    case 'callout':
      return `<div class='${articleCss.callout}'><strong>${esc(block.title)}</strong>${esc(block.text)}</div>`
    case 'code': {
      const label = esc(block.filename || block.lang || 'code')
      return `<div class='${articleCss.codeBlock}'><div class='${articleCss.codeHead}'><span>${label}</span><button type='button' class='${articleCss.codeCopy}' data-copy-code='${esc(block.id)}'>Copy</button></div><pre><code id='code-${esc(block.id)}'>${esc(block.text)}</code></pre></div>`
    }
  }
}

function iconBookmarkSvg(): string {
  return `<svg width='15' height='15' viewBox='0 0 256 256' fill='currentColor' aria-hidden='true'><path d='M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z'/></svg>`
}

function iconHeartSvg(): string {
  return `<svg width='13' height='13' viewBox='0 0 256 256' fill='currentColor' aria-hidden='true'><path d='M178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40ZM128,214.8C109.74,204.16,32,155.69,32,102A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46C224,155.61,146.24,204.15,128,214.8Z'/></svg>`
}

function iconCommentSvg(): string {
  return `<svg width='13' height='13' viewBox='0 0 256 256' fill='currentColor' aria-hidden='true'><path d='M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z'/></svg>`
}

function getActivePost(rt: BlogRuntime): BlogPost | null {
  if (!rt.activePostId) return null
  return rt.state.posts.find((p) => p.id === rt.activePostId) ?? null
}

function getAuthor(rt: BlogRuntime, authorId: string): BlogAuthor {
  return (
    rt.authors[authorId] ??
    rt.authors[rt.currentUserId] ??
    Object.values(rt.authors)[0]
  )
}

function showToast(rt: BlogRuntime, message: string): void {
  const el = document.getElementById('blog-toast')
  if (!el) return
  el.textContent = message
  el.hidden = false
  if (rt.toastTimer !== null) window.clearTimeout(rt.toastTimer)
  rt.toastTimer = window.setTimeout(() => {
    el.hidden = true
    rt.toastTimer = null
  }, 2400)
}

function navigateBlog(href: string): void {
  const nav = (
    window as unknown as {
      navigation?: { navigate?: (url: string) => void }
    }
  ).navigation
  if (nav?.navigate) {
    nav.navigate(href)
  } else {
    window.location.href = href
  }
}

function buildBlogIndexHref(
  rt: BlogRuntime,
  overrides: {
    filter?: BlogFilter
    tag?: string | null
    series?: string | null
    author?: string | null
    sort?: BlogSort
    q?: string
    layout?: BlogLayout
  } = {}
): string {
  const params = new URLSearchParams()
  const filter = overrides.filter ?? rt.filter
  const tag = 'tag' in overrides ? overrides.tag : rt.activeTag
  const series = 'series' in overrides ? overrides.series : rt.activeSeriesId
  const author = 'author' in overrides ? overrides.author : rt.activeAuthorId
  const sort = overrides.sort ?? rt.sort
  const q = (overrides.q ?? rt.query).trim()
  const layout = overrides.layout ?? rt.state.layout

  if (filter && filter !== 'all') params.set('filter', filter)
  if (tag) params.set('tag', tag)
  if (series) params.set('series', series)
  if (author) params.set('author', author)
  if (sort && sort !== 'latest') params.set('sort', sort)
  if (q) params.set('q', q)
  if (layout && layout !== 'list') params.set('layout', layout)

  const qs = params.toString()
  return qs ? `/blog?${qs}` : '/blog'
}

function syncUrl(slug: string | null): void {
  const next = slug ? `/blog/${encodeURIComponent(slug)}` : '/blog'
  if (next === `${location.pathname}${location.search}`) {
    return
  }
  navigateBlog(next)
}

function renderCardFoot(
  rt: BlogRuntime,
  post: BlogPost,
  showComments = true
): string {
  const author = getAuthor(rt, post.authorId)
  const avatarIllus = author.illustrated ? " data-illus='true'" : ''
  const commentStat = showComments
    ? `<span class='${css.stat}'>${iconCommentSvg()}${post.comments.length}</span>`
    : ''
  return `<div class='${css.cardFoot}'>
    <button type='button' class='${css.authorBtn}' data-pick-author='${esc(author.id)}'>
      <img src='${esc(author.avatar)}' alt='' referrerpolicy='no-referrer' class='${css.avatar}' data-size='xs'${avatarIllus} />
      <span>${esc(author.name)}</span>
    </button>
    <span class='${css.footSpacer}'></span>
    <span class='${css.stat}'>${iconHeartSvg()}${post.likes}</span>
    ${commentStat}
    <button type='button' class='${css.iconBtn}' data-size='sm' data-toggle-save='${esc(post.id)}' aria-pressed='${post.saved ? 'true' : 'false'}' aria-label='${post.saved ? 'Remove bookmark' : 'Bookmark post'}'>
      ${iconBookmarkSvg()}
    </button>
  </div>`
}

function renderPostRow(rt: BlogRuntime, post: BlogPost): string {
  const series = post.seriesId
    ? rt.series.find((s) => s.id === post.seriesId)
    : undefined
  const seriesPart = series
    ? `<span class='${css.metaSep}' aria-hidden='true'>·</span><span>${esc(series.title)} Pt ${post.seriesPart ?? 1}</span>`
    : ''

  return `<article class='${postCardCss.row}' data-post-card='${esc(post.id)}'>
    <button type='button' class='${postCardCss.rowThumb}' data-open-post='${esc(post.id)}' aria-label='Read ${esc(post.title)}'>
      <img src='${esc(post.image)}' alt='${esc(post.alt)}' referrerpolicy='no-referrer' loading='lazy' />
    </button>
    <div class='${postCardCss.rowBody}'>
      <div class='${css.meta}'>
        <span class='${css.metaCat}'>${esc(post.category)}</span>
        ${seriesPart}
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <time>${esc(post.date)}</time>
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <span>${post.readMin} min read</span>
      </div>
      <h3 class='${postCardCss.rowTitle}'>
        <button type='button' data-open-post='${esc(post.id)}'>${esc(post.title)}</button>
      </h3>
      <p class='${postCardCss.rowExcerpt}'>${esc(post.excerpt)}</p>
      ${renderCardFoot(rt, post, true)}
    </div>
  </article>`
}

function renderHeroSlot(
  rt: BlogRuntime,
  lead: BlogPost,
  secondary: BlogPost[]
): string {
  const secHtml = secondary
    .map(
      (post) => `<article class='${heroCss.secCard}'>
        <button type='button' class='${heroCss.secMedia}' data-open-post='${esc(post.id)}' aria-label='Read ${esc(post.title)}'>
          <img src='${esc(post.image)}' alt='${esc(post.alt)}' referrerpolicy='no-referrer' />
        </button>
        <div class='${css.meta}'>
          <span class='${css.metaCat}'>${esc(post.category)}</span>
          <span class='${css.metaSep}' aria-hidden='true'>·</span>
          <time>${esc(post.date)}</time>
          <span class='${css.metaSep}' aria-hidden='true'>·</span>
          <span>${post.readMin} min read</span>
        </div>
        <h2 class='${heroCss.secTitle}'>
          <button type='button' data-open-post='${esc(post.id)}'>${esc(post.title)}</button>
        </h2>
        <p class='${heroCss.secExcerpt}'>${esc(post.excerpt)}</p>
        ${renderCardFoot(rt, post, false)}
      </article>`
    )
    .join('')

  return `<section class='${heroCss.featured}' aria-label='Featured post'>
    <button type='button' class='${heroCss.leadMedia}' data-open-post='${esc(lead.id)}' aria-label='Read ${esc(lead.title)}'>
      <img src='${esc(lead.image)}' alt='${esc(lead.alt)}' referrerpolicy='no-referrer' />
    </button>
    <div class='${heroCss.leadBody}'>
      <div class='${css.meta}'>
        <span class='${css.metaCat}'>Featured · ${esc(lead.category)}</span>
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <time>${esc(lead.date)}</time>
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <span>${lead.readMin} min read</span>
      </div>
      <h1 class='${heroCss.leadTitle}'>
        <button type='button' data-open-post='${esc(lead.id)}'>${esc(lead.title)}</button>
      </h1>
      <p class='${heroCss.leadExcerpt}'>${esc(lead.excerpt)}</p>
      ${renderCardFoot(rt, lead, true)}
    </div>
  </section>
  ${secondary.length > 0 ? `<section class='${heroCss.secondary}' aria-label='Recent highlights'>${secHtml}</section>` : ''}`
}

function hasActiveFilter(rt: BlogRuntime): boolean {
  return (
    rt.filter !== 'all' ||
    rt.sort !== 'latest' ||
    rt.query.trim().length > 0 ||
    rt.activeTag !== null ||
    rt.activeSeriesId !== null ||
    rt.activeAuthorId !== null
  )
}

function renderIndex(rt: BlogRuntime): void {
  const savedCount = rt.state.posts.filter((p) => p.saved).length
  const savedCountEl = document.getElementById('blog-saved-count')
  if (savedCountEl) savedCountEl.textContent = String(savedCount)

  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-filter]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.filter === rt.filter ? 'true' : 'false'
    )
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-set-layout]'
  )) {
    btn.setAttribute(
      'aria-pressed',
      btn.dataset.setLayout === rt.state.layout ? 'true' : 'false'
    )
  }

  const filtered = sortPosts(
    filterPosts(
      rt.state.posts,
      rt.filter,
      rt.query,
      rt.activeTag,
      rt.activeSeriesId,
      rt.activeAuthorId
    ),
    rt.sort
  )

  const filterBar = document.getElementById('blog-filter-bar')
  const filterSummary = document.getElementById('blog-filter-summary')
  const parts: string[] = []
  if (rt.filter === 'Saved') parts.push('Saved bookmarks')
  else if (rt.filter !== 'all') parts.push(rt.filter)
  if (rt.activeSeriesId) {
    const s = rt.series.find((x) => x.id === rt.activeSeriesId)
    if (s) parts.push(`Series: ${s.title}`)
  }
  if (rt.activeTag) parts.push(`#${rt.activeTag}`)
  if (rt.activeAuthorId) {
    parts.push(getAuthor(rt, rt.activeAuthorId).name)
  }
  if (rt.query.trim()) parts.push(`"${rt.query.trim()}"`)

  if (filterBar && filterSummary) {
    if (parts.length > 0) {
      filterBar.hidden = false
      filterSummary.innerHTML = `Showing <strong>${filtered.length}</strong> ${filtered.length === 1 ? 'post' : 'posts'} · ${esc(parts.join(' · '))}`
    } else {
      filterBar.hidden = true
    }
  }

  const heroSlot = document.getElementById('blog-hero-slot')
  const listEl = document.getElementById('blog-post-list')
  const emptyEl = document.getElementById('blog-empty')
  const feedTitle = document.getElementById('blog-feed-title')
  const feedCount = document.getElementById('blog-feed-count')

  const showHero = !hasActiveFilter(rt) && filtered.length >= 3
  if (heroSlot) {
    if (showHero) {
      heroSlot.hidden = false
      heroSlot.innerHTML = renderHeroSlot(
        rt,
        filtered[0],
        filtered.slice(1, 3)
      )
    } else {
      heroSlot.hidden = true
      heroSlot.innerHTML = ''
    }
  }

  const feedRows = showHero ? filtered.slice(3) : filtered
  if (feedTitle) {
    feedTitle.textContent = showHero
      ? 'More posts'
      : rt.filter === 'Saved'
        ? 'Bookmarked posts'
        : 'Posts'
  }
  if (feedCount) feedCount.textContent = String(feedRows.length)

  if (listEl) {
    listEl.dataset.layout = rt.state.layout
    listEl.innerHTML = feedRows
      .map((post) => renderPostRow(rt, post))
      .join('')
    listEl.hidden = filtered.length === 0
  }
  if (emptyEl) emptyEl.hidden = filtered.length > 0
}

function renderAside(rt: BlogRuntime): void {
  const asideTitle = document.getElementById('blog-aside-title')
  const asideIndex = document.getElementById('blog-aside-index')
  const asideArt = document.getElementById('blog-aside-article')
  const isArt = rt.view === 'article' && getActivePost(rt) !== null

  if (asideTitle)
    asideTitle.textContent = isArt ? 'Outline' : 'Browse'
  if (asideIndex) asideIndex.hidden = isArt
  if (asideArt) asideArt.hidden = !isArt

  if (isArt) {
    const post = getActivePost(rt)
    if (!post) return
    const headings = post.blocks.filter((b) => b.type === 'h2')
    const tocList = document.getElementById('blog-toc-list')
    if (tocList) {
      tocList.innerHTML =
        headings.length > 0
          ? headings
              .map(
                (h, i) =>
                  `<button type='button' class='${asideCss.tocBtn}' data-jump-sec='${esc(h.id)}' data-active='${i === 0 ? 'true' : 'false'}'>${esc(h.text)}</button>`
              )
              .join('')
          : `<p class='${asideCss.asideEmpty}'>Single-section post.</p>`
    }
    const details = document.getElementById('blog-art-details')
    if (details) {
      const series = post.seriesId
        ? rt.series.find((s) => s.id === post.seriesId)
        : undefined
      const parts = [
        `${post.category}`,
        `${post.date}`,
        `${post.readMin} min read`
      ]
      if (series)
        parts.push(`${series.title} Pt ${post.seriesPart ?? 1}`)
      details.textContent = parts.join(' · ')
    }
    return
  }

  const savedPosts = sortPosts(
    rt.state.posts.filter((p) => p.saved),
    'latest'
  )
  const savedCountEl = document.getElementById(
    'blog-aside-saved-count'
  )
  const savedListEl = document.getElementById('blog-aside-saved-list')
  if (savedCountEl)
    savedCountEl.textContent = String(savedPosts.length)
  if (savedListEl) {
    savedListEl.innerHTML =
      savedPosts.length === 0
        ? `<p class='${asideCss.asideEmpty}'>Bookmark posts to keep them handy here.</p>`
        : savedPosts
            .map(
              (p) =>
                `<button type='button' class='${asideCss.savedItem}' data-open-post='${esc(p.id)}'><strong>${esc(p.title)}</strong><span>${esc(p.category)} · ${p.readMin} min read</span></button>`
            )
            .join('')
  }

  const seriesEl = document.getElementById('blog-aside-series')
  if (seriesEl) {
    seriesEl.innerHTML = rt.series
      .map((s) => {
        const stats = getSeriesStats(s, rt.state.posts)
        const pressed = rt.activeSeriesId === s.id ? 'true' : 'false'
        return `<button type='button' class='${asideCss.seriesBtn}' data-pick-series='${esc(s.id)}' aria-pressed='${pressed}'><strong>${esc(s.title)}</strong><span>${stats.count} ${stats.count === 1 ? 'post' : 'posts'} · ${stats.totalMin} min total</span></button>`
      })
      .join('')
  }

  const topicsEl = document.getElementById('blog-aside-topics')
  if (topicsEl) {
    const tags = getTagCounts(rt.state.posts)
    topicsEl.innerHTML = tags
      .map(({ tag, count }) => {
        const pressed = rt.activeTag === tag ? 'true' : 'false'
        return `<button type='button' class='${asideCss.topicBtn}' data-pick-tag='${esc(tag)}' aria-pressed='${pressed}'><span>#${esc(tag)}</span><small>${count}</small></button>`
      })
      .join('')
  }

  const authorsEl = document.getElementById('blog-aside-authors')
  if (authorsEl) {
    const writers = Object.values(rt.authors).filter((a) =>
      rt.state.posts.some((p) => p.authorId === a.id)
    )
    authorsEl.innerHTML = writers
      .map((a) => {
        const count = rt.state.posts.filter(
          (p) => p.authorId === a.id
        ).length
        const pressed = rt.activeAuthorId === a.id ? 'true' : 'false'
        const illusAttr = a.illustrated ? " data-illus='true'" : ''
        return `<button type='button' class='${asideCss.writerBtn}' data-pick-author='${esc(a.id)}' aria-pressed='${pressed}'><img src='${esc(a.avatar)}' alt='' referrerpolicy='no-referrer' class='${css.avatar}' data-size='xs'${illusAttr} /><div class='${asideCss.writerInfo}'><strong>${esc(a.name)}</strong><span>${esc(a.role)} · ${count} ${count === 1 ? 'post' : 'posts'}</span></div></button>`
      })
      .join('')
  }
}

function renderArticle(rt: BlogRuntime): void {
  const post = getActivePost(rt)
  const mount = document.getElementById('blog-article-mount')
  if (!post || !mount) return

  const author = getAuthor(rt, post.authorId)
  const series = post.seriesId
    ? rt.series.find((s) => s.id === post.seriesId)
    : undefined
  const liked = rt.state.likedPostIds.includes(post.id)
  const { prev, next } = getAdjacentPosts(post.id, rt.state.posts)
  const related = getRelatedPosts(post, rt.state.posts, 3)

  const crumb = document.getElementById('blog-art-crumb')
  if (crumb) {
    crumb.textContent = `${post.category} · ${post.date} · ${post.readMin} min read`
  }

  const topSaveBtn = document.getElementById('blog-top-save-btn')
  if (topSaveBtn) {
    topSaveBtn.setAttribute(
      'aria-pressed',
      post.saved ? 'true' : 'false'
    )
    topSaveBtn.setAttribute(
      'aria-label',
      post.saved ? 'Remove bookmark' : 'Bookmark post'
    )
  }

  const topDeleteBtn = document.getElementById('blog-top-delete-btn')
  if (topDeleteBtn) topDeleteBtn.hidden = !post.userCreated

  const seriesCrumb = series
    ? `<span class='${css.metaSep}' aria-hidden='true'>·</span><span>${esc(series.title)} Pt ${post.seriesPart ?? 1}</span>`
    : ''

  const bodyHtml = post.blocks.map(renderBlockHtml).join('')
  const tagsHtml = post.tags
    .map(
      (tag) =>
        `<button type='button' class='${articleCss.tagLink}' data-pick-tag='${esc(tag)}'>#${esc(tag)}</button>`
    )
    .join('')

  const prevHtml = prev
    ? `<button type='button' class='${articleCss.adjBtn}' data-open-post='${esc(prev.id)}'><span>Newer post</span><strong>${esc(prev.title)}</strong></button>`
    : '<div></div>'
  const nextHtml = next
    ? `<button type='button' class='${articleCss.adjBtn}' data-dir='next' data-open-post='${esc(next.id)}'><span>Older post</span><strong>${esc(next.title)}</strong></button>`
    : '<div></div>'

  const relatedHtml =
    related.length > 0
      ? `<section class='${css.related}'>
          <h2 class='${css.sectionTitle}'>Related posts</h2>
          <div class='${css.relatedGrid}'>
            ${related
              .map(
                (r) =>
                  `<button type='button' class='${articleCss.relCard}' data-open-post='${esc(r.id)}'><img src='${esc(r.image)}' alt='${esc(r.alt)}' referrerpolicy='no-referrer' loading='lazy' /><strong>${esc(r.title)}</strong><span>${esc(r.category)} · ${r.readMin} min read</span></button>`
              )
              .join('')}
          </div>
        </section>`
      : ''

  const commentsHtml = post.comments
    .map((c) => {
      const ca = getAuthor(rt, c.authorId)
      const cLiked = rt.state.likedCommentIds.includes(c.id)
      const illusAttr = ca.illustrated ? " data-illus='true'" : ''
      return `<div class='${css.commentRow}'>
        <img src='${esc(ca.avatar)}' alt='' referrerpolicy='no-referrer' class='${css.avatar}' data-size='xs'${illusAttr} />
        <div class='${css.commentBody}'>
          <div class='${css.commentHead}'>
            <strong>${esc(ca.name)}</strong>
            <span>· ${esc(c.time)}</span>
          </div>
          <p>${esc(c.text)}</p>
          <button type='button' class='${css.commentLike}' data-like-comment='${esc(c.id)}' aria-pressed='${cLiked ? 'true' : 'false'}'>
            ${iconHeartSvg()}
            <span>${c.likes}</span>
          </button>
        </div>
      </div>`
    })
    .join('')

  const caption = post.imageCaption
    ? `<figcaption>${esc(post.imageCaption)}</figcaption>`
    : ''
  const illusAttr = author.illustrated ? " data-illus='true'" : ''

  mount.innerHTML = `<header class='${articleCss.artHeader}'>
      <div class='${css.meta}'>
        <span class='${css.metaCat}'>${esc(post.category)}</span>
        ${seriesCrumb}
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <time>${esc(post.date)}</time>
        <span class='${css.metaSep}' aria-hidden='true'>·</span>
        <span>${post.readMin} min read</span>
      </div>
      <h1 class='${articleCss.artTitle}'>${esc(post.title)}</h1>
      <p class='${articleCss.artSub}'>${esc(post.excerpt)}</p>
      <div class='${articleCss.artByline}'>
        <img src='${esc(author.avatar)}' alt='' referrerpolicy='no-referrer' class='${css.avatar}'${illusAttr} />
        <div class='${articleCss.artBylineText}'>
          <strong><button type='button' data-pick-author='${esc(author.id)}'>${esc(author.name)}</button></strong>
          <span>${esc(author.role)} · ${esc(author.handle)}</span>
        </div>
      </div>
    </header>

    <figure class='${articleCss.artFigure}'>
      <img src='${esc(post.image)}' alt='${esc(post.alt)}' referrerpolicy='no-referrer' />
      ${caption}
    </figure>

    <div class='${articleCss.prose}'>${bodyHtml}</div>

    ${tagsHtml ? `<div class='${articleCss.artTags}'>${tagsHtml}</div>` : ''}

    <div class='${articleCss.artActions}'>
      <button type='button' class='${css.ghostBtn}' id='blog-art-like-btn' aria-pressed='${liked ? 'true' : 'false'}'>
        ${iconHeartSvg()}
        <span>${liked ? 'Liked' : 'Like'} · ${post.likes}</span>
      </button>
      <button type='button' class='${css.ghostBtn}' data-toggle-save='${esc(post.id)}' aria-pressed='${post.saved ? 'true' : 'false'}'>
        ${iconBookmarkSvg()}
        <span>${post.saved ? 'Bookmarked' : 'Bookmark'}</span>
      </button>
      <button type='button' class='${css.ghostBtn}' id='blog-art-copy-btn'>
        <span>Copy link</span>
      </button>
    </div>

    <div class='${css.authorCard}'>
      <img src='${esc(author.avatar)}' alt='' referrerpolicy='no-referrer' class='${css.avatar}' data-size='lg'${illusAttr} />
      <div class='${css.authorCardBody}'>
        <strong>${esc(author.name)}</strong>
        <p>${esc(author.bio)}</p>
      </div>
      <button type='button' class='${css.ghostBtn}' data-pick-author='${esc(author.id)}'>More posts</button>
    </div>

    ${prev || next ? `<nav class='${css.adjacent}' aria-label='Adjacent posts'>${prevHtml}${nextHtml}</nav>` : ''}

    ${relatedHtml}

    <section class='${css.comments}' id='blog-comments'>
      <h2 class='${css.sectionTitle}'>Comments (${post.comments.length})</h2>
      <form class='${css.commentForm}' id='blog-comment-form'>
        <textarea id='blog-comment-input' placeholder='Add a comment…' required></textarea>
        <div class='${css.commentFormFoot}'>
          <button type='submit' class='${css.primaryBtn}'>Post comment</button>
        </div>
      </form>
      <div class='${css.commentList}'>
        ${commentsHtml || `<p class='${asideCss.asideEmpty}'>No comments yet. Start the discussion above.</p>`}
      </div>
    </section>`
}

function syncView(rt: BlogRuntime): void {
  const isArt = rt.view === 'article' && getActivePost(rt) !== null
  rt.root.dataset.view = isArt ? 'article' : 'index'

  const barIndex = document.getElementById('blog-bar-index')
  const barArt = document.getElementById('blog-bar-article')
  const searchWrap = document.getElementById('blog-search-wrap')
  const artActions = document.getElementById('blog-art-top-actions')
  const viewIndex = document.getElementById('blog-view-index')
  const viewArt = document.getElementById('blog-view-article')

  if (barIndex) barIndex.hidden = isArt
  if (barArt) barArt.hidden = !isArt
  if (searchWrap) searchWrap.hidden = isArt
  if (artActions) artActions.hidden = !isArt
  if (viewIndex) viewIndex.hidden = isArt
  if (viewArt) viewArt.hidden = !isArt

  if (isArt) renderArticle(rt)
  else renderIndex(rt)
  renderAside(rt)
}

function openPost(
  rt: BlogRuntime,
  postId: string,
  pushUrl = true
): void {
  const post = rt.state.posts.find((p) => p.id === postId)
  if (!post) return
  if (pushUrl && !rt.state.posts.some((p) => p.id === postId && p.id.startsWith('user-'))) {
    navigateBlog(`/blog/${encodeURIComponent(post.slug)}`)
    return
  }
  rt.activePostId = post.id
  rt.view = 'article'
  if (pushUrl) syncUrl(post.slug)
  syncView(rt)
  const scrollEl = document.getElementById('blog-view-article')
  if (scrollEl) scrollEl.scrollTop = 0
}

function backToIndex(rt: BlogRuntime, pushUrl = true): void {
  if (pushUrl) {
    navigateBlog('/blog')
    return
  }
  rt.view = 'index'
  rt.activePostId = null
  syncView(rt)
}

function clearFilters(_rt: BlogRuntime): void {
  navigateBlog('/blog')
}

function copyCurrentPostLink(rt: BlogRuntime): void {
  const post = getActivePost(rt)
  if (!post) return
  const next = `${location.origin}/blog/${encodeURIComponent(post.slug)}`
  navigator.clipboard?.writeText(next).catch(() => {})
  showToast(rt, 'Link copied to clipboard')
}

function closeComposer(): void {
  const modal = document.getElementById('blog-composer-modal')
  if (modal) modal.hidden = true
}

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

function openComposer(): void {
  const modal = document.getElementById('blog-composer-modal')
  if (!modal) return
  modal.hidden = false
  setComposerMode('edit')
  updateComposerStats()
  window.requestAnimationFrame(() =>
    document.getElementById('blog-in-title')?.focus()
  )
}

function publishComposerPost(rt: BlogRuntime, form: HTMLFormElement | null): void {
  if (!form) return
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

function updateActiveHeading(rt: BlogRuntime): void {
  if (rt.view !== 'article') return
  const post = getActivePost(rt)
  const scrollEl = document.getElementById('blog-view-article')
  if (!post || !scrollEl) return
  const headings = post.blocks.filter((b) => b.type === 'h2')
  if (headings.length === 0) return

  const topEdge = scrollEl.getBoundingClientRect().top
  let activeId = headings[0].id
  for (const h of headings) {
    const node = document.getElementById(`sec-${h.id}`)
    if (!node) continue
    if (node.getBoundingClientRect().top - topEdge <= 120) {
      activeId = h.id
    }
  }
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>(
    '[data-jump-sec]'
  )) {
    btn.dataset.active =
      btn.dataset.jumpSec === activeId ? 'true' : 'false'
  }
}

function getBlogRt(el?: EventTarget | null): BlogRuntime | null {
  const fromTarget =
    el instanceof Element ? el.closest<BlogRoot>('#blog') : null
  const root =
    fromTarget ?? (document.getElementById('blog') as BlogRoot | null)
  return root?.__blogRt ?? null
}

export function selectPost(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.openPost

  if (rt && id) {
    openPost(rt, id)
  }
}

export function togglePostSave(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const id = btn?.dataset.toggleSave

  if (!rt || !id) {
    return
  }

  const post = rt.state.posts.find((p) => p.id === id)

  if (post) {
    post.saved = !post.saved
    saveState(rt.state)
    syncView(rt)
    showToast(rt, post.saved ? 'Post bookmarked' : 'Bookmark removed')
  }
}

function onArtLikeClick(): void {
  const rt = getBlogRt()
  const post = rt ? getActivePost(rt) : null

  if (!rt || !post) {
    return
  }

  const idx = rt.state.likedPostIds.indexOf(post.id)

  if (idx === -1) {
    rt.state.likedPostIds.push(post.id)
    post.likes += 1
  } else {
    rt.state.likedPostIds.splice(idx, 1)
    post.likes = Math.max(0, post.likes - 1)
  }

  saveState(rt.state)
  renderArticle(rt)
}

export function toggleSeries(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const nextId = btn?.dataset.pickSeries

  if (!rt || !nextId) {
    return
  }

  const series = rt.activeSeriesId === nextId ? null : nextId
  navigateBlog(buildBlogIndexHref(rt, { series }))
}

export function toggleTag(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const nextTag = btn?.dataset.pickTag

  if (!rt || !nextTag) {
    return
  }

  const tag = rt.activeTag === nextTag ? null : nextTag
  navigateBlog(buildBlogIndexHref(rt, { tag }))
}

export function toggleAuthor(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const nextAuthor = btn?.dataset.pickAuthor

  if (!rt || !nextAuthor) {
    return
  }

  const author = rt.activeAuthorId === nextAuthor ? null : nextAuthor
  navigateBlog(buildBlogIndexHref(rt, { author }))
}

export function resetFilters(): void {
  const rt = getBlogRt()

  if (rt) {
    clearFilters(rt)
  }
}

export function setLayout(ev: Event): void {
  const rt = getBlogRt()
  const btn = ev.currentTarget as HTMLElement | null
  const layout = btn?.dataset.setLayout

  if (!rt || !layout) {
    return
  }

  rt.state.layout = layout === 'grid' ? 'grid' : 'list'
  saveState(rt.state)
  renderIndex(rt)
}

export function changeSort(ev: Event): void {
  const select = ev.currentTarget as HTMLSelectElement | null

  if (!select) {
    return
  }

  const url = new URL(location.href)
  if (select.value === 'latest') {
    url.searchParams.delete('sort')
  } else {
    url.searchParams.set('sort', select.value)
  }

  const nav = (
    window as unknown as {
      navigation?: { navigate?: (href: string) => unknown }
    }
  ).navigation

  if (typeof nav?.navigate === 'function') {
    nav.navigate(`${url.pathname}${url.search}`)
    return
  }

  location.href = `${url.pathname}${url.search}`
}

function onCommentSubmit(ev: Event): void {
  ev.preventDefault()
  const rt = getBlogRt()

  if (!rt) {
    return
  }

  const post = getActivePost(rt)
  const input = document.getElementById(
    'blog-comment-input'
  ) as HTMLTextAreaElement | null
  const text = input?.value.trim() ?? ''

  if (!post || !text) {
    return
  }

  const comment: BlogComment = {
    id: `bc-${Date.now()}`,
    authorId: rt.currentUserId,
    time: 'Just now',
    text,
    likes: 0
  }

  post.comments.push(comment)
  saveState(rt.state)
  renderArticle(rt)
  showToast(rt, 'Comment posted')
}

export function syncArticleProgress(): void {
  const rt = getBlogRt()

  if (!rt || rt.scrollRaf !== null) {
    return
  }

  rt.scrollRaf = window.requestAnimationFrame(() => {
    const cur = getBlogRt()

    if (!cur) {
      return
    }

    cur.scrollRaf = null
    updateActiveHeading(cur)
  })
}

export function handleClick(ev: Event): void {
  const target = ev.target as Element | null
  const rt = getBlogRt()
  if (!target || !rt) return

  const copyBtn = target.closest<HTMLElement>('[data-copy-code]')
  if (copyBtn?.dataset.copyCode) {
    const codeEl = document.getElementById(`code-${copyBtn.dataset.copyCode}`)
    if (codeEl) {
      navigator.clipboard
        ?.writeText(codeEl.textContent ?? '')
        .catch(() => {})
      copyBtn.textContent = 'Copied'
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy'
      }, 1500)
    }
    return
  }

  const openBtn = target.closest<HTMLElement>('[data-open-post]')
  if (openBtn?.dataset.openPost) {
    if (openBtn instanceof HTMLAnchorElement) return
    openPost(rt, openBtn.dataset.openPost)
    return
  }

  const saveBtn = target.closest<HTMLElement>('[data-toggle-save]')
  if (saveBtn?.dataset.toggleSave) {
    const post = rt.state.posts.find((p) => p.id === saveBtn.dataset.toggleSave)
    if (post) {
      post.saved = !post.saved
      saveState(rt.state)
      syncView(rt)
      showToast(rt, post.saved ? 'Post bookmarked' : 'Bookmark removed')
    }
    return
  }

  const likeCommentBtn = target.closest<HTMLElement>('[data-like-comment]')
  if (likeCommentBtn?.dataset.likeComment) {
    const post = getActivePost(rt)
    const comment = post?.comments.find(
      (c) => c.id === likeCommentBtn.dataset.likeComment
    )
    if (comment) {
      const idx = rt.state.likedCommentIds.indexOf(comment.id)
      if (idx === -1) {
        rt.state.likedCommentIds.push(comment.id)
        comment.likes += 1
      } else {
        rt.state.likedCommentIds.splice(idx, 1)
        comment.likes = Math.max(0, comment.likes - 1)
      }
      saveState(rt.state)
      renderArticle(rt)
    }
    return
  }

  const seriesBtn = target.closest<HTMLElement>('[data-pick-series]')
  if (seriesBtn?.dataset.pickSeries) {
    if (seriesBtn instanceof HTMLAnchorElement) return
    const nextId = seriesBtn.dataset.pickSeries
    const series = rt.activeSeriesId === nextId ? null : nextId
    navigateBlog(buildBlogIndexHref(rt, { series }))
    return
  }

  const tagBtn = target.closest<HTMLElement>('[data-pick-tag]')
  if (tagBtn?.dataset.pickTag) {
    if (tagBtn instanceof HTMLAnchorElement) return
    const nextTag = tagBtn.dataset.pickTag
    const tag = rt.activeTag === nextTag ? null : nextTag
    navigateBlog(buildBlogIndexHref(rt, { tag }))
    return
  }

  const authorBtn = target.closest<HTMLElement>('[data-pick-author]')
  if (authorBtn?.dataset.pickAuthor) {
    if (authorBtn instanceof HTMLAnchorElement) return
    const nextAuthor = authorBtn.dataset.pickAuthor
    const author = rt.activeAuthorId === nextAuthor ? null : nextAuthor
    navigateBlog(buildBlogIndexHref(rt, { author }))
    return
  }

  const secBtn = target.closest<HTMLElement>('[data-jump-sec]')
  if (secBtn?.dataset.jumpSec) {
    document
      .getElementById(`sec-${secBtn.dataset.jumpSec}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }

  if (target.closest('#blog-art-like-btn')) {
    onArtLikeClick()
    return
  }

  if (target.closest('#blog-art-copy-btn')) {
    const rt = getBlogRt()
    if (rt) copyCurrentPostLink(rt)
  }
}

export function handleSubmit(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '#blog-comment-form'
  )
  if (form) {
    onCommentSubmit(ev)
  }
}

function bindGlobalSideEffects(rt: BlogRuntime): void {
  const { signal } = rt

  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape') {
        const modal = document.getElementById('blog-composer-modal')

        if (modal && !modal.hidden) {
          closeComposer()
        }
      }
    },
    { signal }
  )



  document.addEventListener(
    'blog:click',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) handleClick(orig)
    },
    { signal }
  )

  document.addEventListener('blog:open-composer', () => openComposer(), {
    signal
  })
  document.addEventListener('blog:close-composer', () => closeComposer(), {
    signal
  })
  document.addEventListener(
    'blog:composer-mode',
    (ev) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode
      if (mode) setComposerMode(mode === 'preview' ? 'preview' : 'edit')
    },
    { signal }
  )
  document.addEventListener(
    'blog:choose-cover',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ url?: string; alt?: string; el?: HTMLElement | null }>
      ).detail
      if (!detail?.url) return
      rt.selectedCoverUrl = detail.url
      rt.selectedCoverAlt = detail.alt || DEFAULT_COVER_ALT
      for (const el of rt.root.querySelectorAll<HTMLButtonElement>(
        '[data-cover-url]'
      )) {
        el.setAttribute('aria-pressed', el === detail.el ? 'true' : 'false')
      }
    },
    { signal }
  )
  document.addEventListener('blog:composer-stats', () => updateComposerStats(), {
    signal
  })
  document.addEventListener(
    'blog:publish-post',
    (ev) => {
      const form = (ev as CustomEvent<{ form?: HTMLFormElement | null }>).detail
        ?.form ?? null
      publishComposerPost(rt, form)
    },
    { signal }
  )
  document.addEventListener(
    'blog:toggle-current-save',
    () => {
      const post = getActivePost(rt)
      if (!post) return
      post.saved = !post.saved
      saveState(rt.state)
      syncView(rt)
      showToast(rt, post.saved ? 'Post bookmarked' : 'Bookmark removed')
    },
    { signal }
  )
  document.addEventListener(
    'blog:copy-post-link',
    () => copyCurrentPostLink(rt),
    { signal }
  )
  document.addEventListener(
    'blog:delete-current-post',
    () => {
      const post = getActivePost(rt)
      if (!post?.userCreated) return
      rt.state.posts = rt.state.posts.filter((p) => p.id !== post.id)
      saveState(rt.state)
      backToIndex(rt)
      showToast(rt, 'Post deleted')
    },
    { signal }
  )
  document.addEventListener('blog:show-index', () => backToIndex(rt), {
    signal
  })
  document.addEventListener(
    'blog:select-filter',
    (ev) => {
      const filter = (ev as CustomEvent<{ filter?: string }>).detail?.filter
      if (!filter) return
      navigateBlog(buildBlogIndexHref(rt, { filter: filter as BlogFilter }))
    },
    { signal }
  )
  document.addEventListener(
    'blog:search-posts',
    (ev) => {
      const query = (ev as CustomEvent<{ query?: string }>).detail?.query
      if (typeof query !== 'string') return
      const trimmed = query.trim()
      if (!trimmed && new URLSearchParams(location.search).has('q')) {
        navigateBlog(buildBlogIndexHref(rt, { q: '' }))
      }
    },
    { signal }
  )
}

export function setupBlog(event: Event): (() => void) | void {
  const root = event.target as BlogRoot
  const payload = loadPayload(root)

  if (!payload) {
    return
  }

  const controller = new AbortController()
  const state = loadState(payload.posts)
  const routeSlug = root.dataset.slug || ''
  const sp = new URLSearchParams(location.search)
  const matchedPost = routeSlug
    ? state.posts.find((p) => p.slug === routeSlug)
    : undefined
  const isRouteArticle = Boolean(routeSlug)

  const rt: BlogRuntime = {
    root,
    currentUserId: payload.currentUserId,
    authors: payload.authors,
    series: payload.series.map((s) => ({
      ...s,
      postIds: s.postIds.slice()
    })),
    state,
    view: isRouteArticle ? 'article' : 'index',
    activePostId: matchedPost?.id ?? null,
    filter: (sp.get('filter') as BlogFilter | null) ?? 'all',
    sort: (sp.get('sort') as BlogSort | null) ?? 'latest',
    query: sp.get('q') ?? '',
    activeTag: sp.get('tag'),
    activeSeriesId: sp.get('series'),
    activeAuthorId: sp.get('author'),
    selectedCoverUrl: DEFAULT_COVER,
    selectedCoverAlt: DEFAULT_COVER_ALT,
    toastTimer: null,
    scrollRaf: null,
    signal: controller.signal
  }

  root.__blogRt = rt

  let hasStoredBlogState = false
  try {
    hasStoredBlogState = Boolean(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    // WHY: localStorage may be inaccessible in restricted browsing modes.
  }

  if ((!isRouteArticle && matchedPost) || hasStoredBlogState) {
    syncView(rt)
  }

  bindGlobalSideEffects(rt)

  return () => {
    controller.abort()
    if (rt.toastTimer !== null) {
      window.clearTimeout(rt.toastTimer)
      rt.toastTimer = null
    }
    if (rt.scrollRaf !== null) {
      window.cancelAnimationFrame(rt.scrollRaf)
      rt.scrollRaf = null
    }
    if (root.__blogRt === rt) {
      delete root.__blogRt
    }
  }
}
