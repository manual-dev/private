const STORAGE_KEY = 'social_state_v1'
const MAX_POST_LENGTH = 280
const RING_CIRCUMFERENCE = 2 * Math.PI * 9
const COPY_RESET_MS = 1500
const CURRENT_USER_NAME = 'Nina Alvarez'
const CURRENT_USER_HANDLE = '@nalvarez'
const CURRENT_USER_AVATAR =
  'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'

type FeedTab = 'for-you' | 'following' | 'media' | 'saved'

interface StoredPost {
  id: string
  text: string
  tags: string[]
  time: string
  photo?: {
    src: string
    alt: string
    caption: string
  }
}

interface StoredReply {
  id: string
  text: string
  time: string
}

interface SocialState {
  likes: Record<string, boolean>
  reposts: Record<string, boolean>
  saves: Record<string, boolean>
  follows: Record<string, boolean>
  pollVotes: Record<string, string>
  replies: Record<string, StoredReply[]>
  posts: StoredPost[]
}

interface LightboxItem {
  src: string
  alt: string
  caption: string
  meta: string
  author: string
}

function emptyState(): SocialState {
  return {
    likes: {},
    reposts: {},
    saves: {},
    follows: {},
    pollVotes: {},
    replies: {},
    posts: []
  }
}

function loadState(): SocialState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return emptyState()
    }
    const parsed = JSON.parse(raw) as Partial<SocialState>
    return {
      likes: parsed.likes ?? {},
      reposts: parsed.reposts ?? {},
      saves: parsed.saves ?? {},
      follows: parsed.follows ?? {},
      pollVotes: parsed.pollVotes ?? {},
      replies: parsed.replies ?? {},
      posts: Array.isArray(parsed.posts) ? parsed.posts : []
    }
  } catch {
    return emptyState()
  }
}

function saveState(state: SocialState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // WHY: localStorage can fail in private contexts; keep in-memory state working.
  }
}

function showToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (className) {
    el.className = className
  }
  if (text !== undefined) {
    el.textContent = text
  }
  return el
}

function createIconUse(symbolId: string, size: number): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('class', 'icon')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'currentColor')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', `#${symbolId}`)
  svg.append(use)
  return svg
}

function positionGlider(
  tabsWrap: HTMLElement | null,
  glider: HTMLElement | null
): void {
  if (!tabsWrap || !glider) {
    return
  }
  const active = tabsWrap.querySelector<HTMLButtonElement>(
    '.soc-tab.is-active'
  )
  if (!active) {
    return
  }
  glider.style.width = `${active.offsetWidth}px`
  glider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function updateStats(root: HTMLElement): void {
  const postsEl = root.querySelector('#soc-stat-posts')
  const repliesEl = root.querySelector('#soc-stat-replies')
  if (postsEl) {
    postsEl.textContent = String(
      root.querySelectorAll('.soc-post').length
    )
  }
  if (repliesEl) {
    repliesEl.textContent = String(
      root.querySelectorAll('.soc-reply').length
    )
  }
}

function applyToggleState(
  post: HTMLElement,
  kind: 'like' | 'repost' | 'save',
  nextActive: boolean,
  adjustCount: boolean
): void {
  const dataKey =
    kind === 'like'
      ? 'liked'
      : kind === 'repost'
        ? 'reposted'
        : 'saved'
  const className =
    kind === 'like'
      ? 'is-liked'
      : kind === 'repost'
        ? 'is-reposted'
        : 'is-saved'
  const wasActive = post.dataset[dataKey] === 'true'
  if (wasActive === nextActive) {
    return
  }

  post.dataset[dataKey] = nextActive ? 'true' : 'false'
  const buttons = post.querySelectorAll<HTMLButtonElement>(
    `[data-action="${kind}"]`
  )
  for (const btn of buttons) {
    btn.setAttribute('aria-pressed', nextActive ? 'true' : 'false')
    if (btn.classList.contains('soc-act')) {
      btn.classList.toggle(className, nextActive)
    }
  }

  if (adjustCount && kind !== 'save') {
    const countEl = post.querySelector<HTMLElement>(
      `[data-count="${kind}"]`
    )
    if (countEl) {
      const current = Number(countEl.textContent ?? '0')
      const next = Math.max(0, current + (nextActive ? 1 : -1))
      countEl.textContent = String(next)
    }
  }
}

function updatePollDisplay(
  pollEl: HTMLElement,
  selectedId: string | null
): void {
  const options = Array.from(
    pollEl.querySelectorAll<HTMLButtonElement>('[data-poll-opt]')
  )
  let total = 0
  for (const opt of options) {
    const base = Number(opt.dataset.baseVotes ?? '0')
    total += base + (opt.dataset.pollOpt === selectedId ? 1 : 0)
  }

  pollEl.dataset.hasVote = selectedId ? 'true' : 'false'
  const totalEl = pollEl.querySelector<HTMLElement>('[data-poll-total]')
  if (totalEl) {
    totalEl.textContent = String(total)
  }

  for (const opt of options) {
    const isSelected = opt.dataset.pollOpt === selectedId
    const base = Number(opt.dataset.baseVotes ?? '0')
    const count = base + (isSelected ? 1 : 0)
    const pct = total > 0 ? Math.round((count / total) * 100) : 0
    opt.classList.toggle('is-selected', isSelected)
    opt.style.setProperty('--poll-pct', `${pct}%`)
    const pctEl = opt.querySelector<HTMLElement>('[data-poll-pct]')
    if (pctEl) {
      pctEl.textContent = `${pct}%`
    }
  }
}

function buildReplyNode(reply: StoredReply): HTMLElement {
  const row = createEl('div', 'soc-reply')
  row.dataset.replyId = reply.id

  const avWrap = createEl('span', 'soc-av-wrap')
  const img = createEl('img', 'soc-avatar soc-avatar--sm')
  img.src = CURRENT_USER_AVATAR
  img.alt = CURRENT_USER_NAME
  avWrap.append(img)

  const body = createEl('div', 'soc-reply-body')
  const head = createEl('div', 'soc-reply-head')
  head.append(createEl('strong', undefined, CURRENT_USER_NAME))
  head.append(createEl('span', 'soc-handle', CURRENT_USER_HANDLE))
  head.append(createEl('span', 'soc-dot', '·'))
  head.append(createEl('span', 'soc-time', reply.time))

  const text = createEl('p', 'soc-reply-text', reply.text)
  body.append(head, text)
  row.append(avWrap, body)
  return row
}

function buildUserPostNode(post: StoredPost): HTMLElement {
  const article = createEl('article', 'soc-post is-entering')
  article.dataset.postId = post.id
  article.dataset.authorId = 'nina'
  article.dataset.tags = post.tags.join(',')
  article.dataset.hasMedia = post.photo ? 'true' : 'false'
  article.dataset.following = 'true'
  article.dataset.saved = 'false'
  article.dataset.liked = 'false'
  article.dataset.reposted = 'false'
  article.dataset.search = [
    CURRENT_USER_NAME,
    CURRENT_USER_HANDLE,
    post.text,
    post.tags.join(' ')
  ]
    .join(' ')
    .toLowerCase()

  const row = createEl('div', 'soc-post-row')
  const avBtn = createEl('button', 'soc-author-av')
  avBtn.type = 'button'
  avBtn.dataset.filterAuthor = 'nina'
  const avWrap = createEl('span', 'soc-av-wrap')
  const avImg = createEl('img', 'soc-avatar soc-avatar--md')
  avImg.src = CURRENT_USER_AVATAR
  avImg.alt = CURRENT_USER_NAME
  avWrap.append(avImg, createEl('span', 'soc-online-dot'))
  avBtn.append(avWrap)

  const main = createEl('div', 'soc-post-main')
  const head = createEl('header', 'soc-post-head')
  const byline = createEl('div', 'soc-post-byline')
  const nameBtn = createEl(
    'button',
    'soc-author-name',
    CURRENT_USER_NAME
  )
  nameBtn.type = 'button'
  nameBtn.dataset.filterAuthor = 'nina'
  byline.append(
    nameBtn,
    createEl('span', 'soc-handle', CURRENT_USER_HANDLE),
    createEl('span', 'soc-dot', '·'),
    createEl('span', 'soc-time', post.time)
  )

  head.append(byline)

  const bodyText = createEl('p', 'soc-post-text', post.text)
  main.append(head, bodyText)

  if (post.photo) {
    const media = createEl('div', 'soc-media soc-media--single')
    media.dataset.postMedia = post.id
    const btn = createEl('button', 'soc-photo-btn')
    btn.type = 'button'
    btn.dataset.lightboxOpen = ''
    btn.dataset.postId = post.id
    btn.dataset.photoIndex = '0'
    btn.dataset.src = post.photo.src
    btn.dataset.caption = post.photo.caption
    btn.dataset.meta = ''
    btn.dataset.author = CURRENT_USER_NAME
    const img = createEl('img')
    img.src = post.photo.src
    img.alt = post.photo.alt
    btn.append(img)
    media.append(btn)
    main.append(media)
  }

  if (post.tags.length > 0) {
    const tagsWrap = createEl('div', 'soc-post-tags')
    for (const tag of post.tags) {
      const tagBtn = createEl('button', 'soc-tag', `#${tag}`)
      tagBtn.type = 'button'
      tagBtn.dataset.filterTag = tag
      tagsWrap.append(tagBtn)
    }
    main.append(tagsWrap)
  }

  const actions = createEl('footer', 'soc-actions')
  const replyBtn = createEl('button', 'soc-act')
  replyBtn.type = 'button'
  replyBtn.dataset.action = 'reply-toggle'
  replyBtn.setAttribute('aria-expanded', 'false')
  const replyCount = createEl('span', undefined, '0')
  replyCount.dataset.count = 'reply'
  replyBtn.append(createIconUse('ph-chat-circle', 16), replyCount)

  const repostBtn = createEl('button', 'soc-act')
  repostBtn.type = 'button'
  repostBtn.dataset.action = 'repost'
  repostBtn.setAttribute('aria-pressed', 'false')
  const repostCount = createEl('span', undefined, '0')
  repostCount.dataset.count = 'repost'
  repostBtn.append(createIconUse('ph-repeat', 16), repostCount)

  const likeBtn = createEl('button', 'soc-act')
  likeBtn.type = 'button'
  likeBtn.dataset.action = 'like'
  likeBtn.setAttribute('aria-pressed', 'false')
  const likeCount = createEl('span', undefined, '0')
  likeCount.dataset.count = 'like'
  likeBtn.append(createIconUse('ph-heart', 16), likeCount)

  const saveBtn = createEl('button', 'soc-act')
  saveBtn.type = 'button'
  saveBtn.dataset.action = 'save'
  saveBtn.setAttribute('aria-pressed', 'false')
  saveBtn.append(createIconUse('ph-bookmark-simple', 16))

  const shareBtn = createEl('button', 'soc-act soc-act--share')
  shareBtn.type = 'button'
  shareBtn.dataset.action = 'share'
  shareBtn.append(createIconUse('ph-share-network', 16))

  actions.append(replyBtn, repostBtn, likeBtn, saveBtn, shareBtn)

  const repliesSection = createEl('section', 'soc-replies')
  repliesSection.dataset.repliesDrawer = ''
  repliesSection.hidden = true
  const replyList = createEl('div', 'soc-reply-list')
  replyList.dataset.replyList = ''
  const replyForm = createEl('form', 'soc-reply-form')
  replyForm.dataset.replyForm = ''
  const rAvWrap = createEl('span', 'soc-av-wrap')
  const rAv = createEl('img', 'soc-avatar soc-avatar--sm')
  rAv.src = CURRENT_USER_AVATAR
  rAv.alt = CURRENT_USER_NAME
  rAvWrap.append(rAv)
  const rInput = createEl('input', 'soc-reply-input')
  rInput.type = 'text'
  rInput.maxLength = 240
  rInput.placeholder = `Reply to ${CURRENT_USER_HANDLE}…`
  const rSubmit = createEl('button', 'soc-reply-submit', 'Reply')
  rSubmit.type = 'submit'
  replyForm.append(rAvWrap, rInput, rSubmit)
  repliesSection.append(replyList, replyForm)

  main.append(actions, repliesSection)
  row.append(avBtn, main)
  article.append(row)
  return article
}

function hydrateState(root: HTMLElement, state: SocialState): void {
  const feed = root.querySelector<HTMLElement>('#soc-feed')
  if (feed) {
    for (let i = state.posts.length - 1; i >= 0; i -= 1) {
      const post = state.posts[i]
      if (
        post &&
        !feed.querySelector(`[data-post-id="${post.id}"]`)
      ) {
        feed.prepend(buildUserPostNode(post))
      }
    }
  }

  for (const [id, liked] of Object.entries(state.likes)) {
    const post = root.querySelector<HTMLElement>(
      `.soc-post[data-post-id="${id}"]`
    )
    if (post) {
      applyToggleState(post, 'like', liked, true)
    }
  }

  for (const [id, reposted] of Object.entries(state.reposts)) {
    const post = root.querySelector<HTMLElement>(
      `.soc-post[data-post-id="${id}"]`
    )
    if (post) {
      applyToggleState(post, 'repost', reposted, true)
    }
  }

  for (const [id, saved] of Object.entries(state.saves)) {
    const post = root.querySelector<HTMLElement>(
      `.soc-post[data-post-id="${id}"]`
    )
    if (post) {
      applyToggleState(post, 'save', saved, false)
    }
  }

  for (const [memberId, following] of Object.entries(state.follows)) {
    applyFollowState(root, memberId, following)
  }

  for (const [pollId, optionId] of Object.entries(state.pollVotes)) {
    const poll = root.querySelector<HTMLElement>(
      `[data-poll="${pollId}"]`
    )
    if (poll) {
      updatePollDisplay(poll, optionId)
    }
  }

  for (const [postId, replyItems] of Object.entries(state.replies)) {
    const post = root.querySelector<HTMLElement>(
      `.soc-post[data-post-id="${postId}"]`
    )
    const list = post?.querySelector<HTMLElement>('[data-reply-list]')
    const countEl = post?.querySelector<HTMLElement>(
      '[data-count="reply"]'
    )
    if (!list) {
      continue
    }
    for (const item of replyItems) {
      if (!list.querySelector(`[data-reply-id="${item.id}"]`)) {
        list.append(buildReplyNode(item))
      }
    }
    if (countEl) {
      countEl.textContent = String(
        list.querySelectorAll('.soc-reply').length
      )
    }
  }

  updateStats(root)
}

function applyFollowState(
  root: HTMLElement,
  memberId: string,
  following: boolean
): void {
  const buttons = root.querySelectorAll<HTMLButtonElement>(
    `[data-follow-btn="${memberId}"]`
  )
  for (const btn of buttons) {
    btn.classList.toggle('is-following', following)
    btn.setAttribute('aria-pressed', following ? 'true' : 'false')
    btn.textContent = following ? 'Following' : 'Follow'
  }
  const posts = root.querySelectorAll<HTMLElement>(
    `.soc-post[data-author-id="${memberId}"]`
  )
  for (const post of posts) {
    post.dataset.following = following ? 'true' : 'false'
  }
}

function copyText(value: string): void {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(value).catch(() => undefined)
  }
}

let socialActiveController: AbortController | null = null
let socialNavBound = false

function initSocial(): void {
  const root = document.querySelector<HTMLElement>('#social-root')
  if (!root) {
    socialActiveController?.abort()
    socialActiveController = null
    return
  }

  if (root.dataset.wired === 'true') {
    return
  }

  socialActiveController?.abort()
  const controller = new AbortController()
  socialActiveController = controller
  const { signal } = controller
  root.dataset.wired = 'true'

  const state = loadState()
  hydrateState(root, state)

  let activeTab: FeedTab = 'for-you'
  let activeTag: string | null = null
  let activeAuthor: string | null = null
  let query = ''
  let attachedPhoto: {
    src: string
    alt: string
    caption: string
  } | null = null
  const selectedComposeTags = new Set<string>()
  let lightboxItems: LightboxItem[] = []
  let lightboxIndex = 0

  const tabsWrap = root.querySelector<HTMLElement>('[data-soc-tabs]')
  const glider = root.querySelector<HTMLElement>('[data-soc-glider]')
  const searchInput = root.querySelector<HTMLInputElement>('#soc-search')
  const filterBanner = root.querySelector<HTMLElement>(
    '#soc-filter-banner'
  )
  const filterText = root.querySelector<HTMLElement>('#soc-filter-text')
  const emptyBox = root.querySelector<HTMLElement>('#soc-empty')
  const emptyText = root.querySelector<HTMLElement>('#soc-empty-text')
  const feedEl = root.querySelector<HTMLElement>('#soc-feed')

  const composerForm =
    root.querySelector<HTMLFormElement>('#soc-composer')
  const composerInput = root.querySelector<HTMLTextAreaElement>(
    '#soc-composer-input'
  )
  const charRing = root.querySelector<SVGCircleElement>('#soc-char-ring')
  const charNum = root.querySelector<HTMLElement>('#soc-char-num')
  const submitBtn = root.querySelector<HTMLButtonElement>(
    '#soc-post-submit'
  )
  const photoPicker = root.querySelector<HTMLElement>('#soc-photo-picker')
  const tagsPicker = root.querySelector<HTMLElement>('#soc-composer-tags')
  const previewWrap = root.querySelector<HTMLElement>(
    '#soc-composer-preview'
  )
  const previewImg =
    root.querySelector<HTMLImageElement>('#soc-preview-img')

  const lightbox =
    root.querySelector<HTMLDialogElement>('#soc-lightbox')
  const lbImg = root.querySelector<HTMLImageElement>('#soc-lb-img')
  const lbAuthor = root.querySelector<HTMLElement>('#soc-lb-author')
  const lbMeta = root.querySelector<HTMLElement>('#soc-lb-meta')
  const lbCaption = root.querySelector<HTMLElement>('#soc-lb-caption')
  const lbPrev = root.querySelector<HTMLButtonElement>('#soc-lb-prev')
  const lbNext = root.querySelector<HTMLButtonElement>('#soc-lb-next')

  const applyFilters = (): void => {
    const posts = Array.from(
      root.querySelectorAll<HTMLElement>('.soc-post')
    )
    const normalizedQuery = query.trim().toLowerCase()
    let visibleCount = 0

    for (const post of posts) {
      let show = true
      if (activeTab === 'following' && post.dataset.following !== 'true') {
        show = false
      }
      if (activeTab === 'media' && post.dataset.hasMedia !== 'true') {
        show = false
      }
      if (activeTab === 'saved' && post.dataset.saved !== 'true') {
        show = false
      }
      if (activeTag) {
        const postTags = (post.dataset.tags ?? '').split(',')
        if (!postTags.includes(activeTag)) {
          show = false
        }
      }
      if (activeAuthor && post.dataset.authorId !== activeAuthor) {
        show = false
      }
      if (
        normalizedQuery &&
        !(post.dataset.search ?? '').includes(normalizedQuery)
      ) {
        show = false
      }

      post.hidden = !show
      if (show) {
        visibleCount += 1
      }
    }

    const topicRows = root.querySelectorAll<HTMLButtonElement>(
      '.soc-topic-row'
    )
    for (const row of topicRows) {
      row.classList.toggle(
        'is-selected',
        Boolean(activeTag && row.dataset.filterTag === activeTag)
      )
    }

    const activeBtns = root.querySelectorAll<HTMLButtonElement>(
      '.soc-active-btn'
    )
    for (const btn of activeBtns) {
      btn.classList.toggle(
        'is-selected',
        Boolean(activeAuthor && btn.dataset.filterAuthor === activeAuthor)
      )
    }

    const parts: string[] = []
    if (activeTag) {
      parts.push(`#${activeTag}`)
    }
    if (activeAuthor) {
      const sample = root.querySelector<HTMLElement>(
        `.soc-post[data-author-id="${activeAuthor}"] .soc-author-name`
      )
      parts.push(sample?.textContent ?? `@${activeAuthor}`)
    }
    if (normalizedQuery) {
      parts.push(`"${query.trim()}"`)
    }

    if (filterBanner && filterText) {
      if (parts.length > 0) {
        filterBanner.hidden = false
        filterText.textContent = `Filtered by ${parts.join(' · ')} (${visibleCount})`
      } else {
        filterBanner.hidden = true
      }
    }

    if (emptyBox && emptyText) {
      emptyBox.hidden = visibleCount > 0
      emptyText.textContent =
        activeTab === 'saved'
          ? 'No bookmarked posts yet.'
          : 'No posts match this view yet.'
    }
  }

  const updateComposerUI = (): void => {
    if (!composerInput) {
      return
    }
    composerInput.style.height = 'auto'
    composerInput.style.height = `${Math.min(200, Math.max(48, composerInput.scrollHeight))}px`
    const length = composerInput.value.length
    const remaining = Math.max(0, MAX_POST_LENGTH - length)
    if (charNum) {
      charNum.textContent = String(remaining)
    }
    if (charRing) {
      const ratio = Math.min(1, length / MAX_POST_LENGTH)
      charRing.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE * (1 - ratio)
      )
      charRing.setAttribute(
        'stroke',
        remaining <= 20 ? 'var(--del)' : 'var(--accent)'
      )
    }
    if (submitBtn) {
      submitBtn.disabled =
        composerInput.value.trim().length === 0 && !attachedPhoto
    }
  }

  const renderLightbox = (): void => {
    const item = lightboxItems[lightboxIndex]
    if (!item || !lbImg || !lbAuthor || !lbMeta || !lbCaption) {
      return
    }
    lbImg.src = item.src
    lbImg.alt = item.alt
    lbAuthor.textContent = item.author
    lbMeta.textContent = item.meta
    lbCaption.textContent = item.caption
    const hasMultiple = lightboxItems.length > 1
    if (lbPrev) {
      lbPrev.hidden = !hasMultiple
    }
    if (lbNext) {
      lbNext.hidden = !hasMultiple
    }
  }

  const resetAllFilters = (): void => {
    activeTab = 'for-you'
    activeTag = null
    activeAuthor = null
    query = ''
    if (searchInput) {
      searchInput.value = ''
    }
    const tabBtns = root.querySelectorAll<HTMLButtonElement>('.soc-tab')
    for (const btn of tabBtns) {
      const isHome = btn.dataset.tab === 'for-you'
      btn.classList.toggle('is-active', isHome)
      btn.setAttribute('aria-selected', isHome ? 'true' : 'false')
    }
    positionGlider(tabsWrap, glider)
    applyFilters()
  }

  requestAnimationFrame(() => positionGlider(tabsWrap, glider))
  const resizeObserver = tabsWrap
    ? new ResizeObserver(() => positionGlider(tabsWrap, glider))
    : null
  if (tabsWrap && resizeObserver) {
    resizeObserver.observe(tabsWrap)
  }
  signal.addEventListener('abort', () => resizeObserver?.disconnect(), {
    once: true
  })

  applyFilters()
  updateComposerUI()

  composerInput?.addEventListener('input', updateComposerUI, { signal })
  composerInput?.addEventListener(
    'keydown',
    (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        composerForm?.requestSubmit()
      }
    },
    { signal }
  )

  composerForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      if (!composerInput || !feedEl) {
        return
      }
      const text = composerInput.value.trim()
      if (!text && !attachedPhoto) {
        return
      }

      const newPost: StoredPost = {
        id: `p-user-${Date.now()}`,
        text: text || attachedPhoto?.caption || '',
        tags: Array.from(selectedComposeTags),
        time: 'Just now',
        photo: attachedPhoto ?? undefined
      }

      state.posts.unshift(newPost)
      saveState(state)

      const node = buildUserPostNode(newPost)
      feedEl.prepend(node)
      composerInput.value = ''
      attachedPhoto = null
      if (previewWrap) {
        previewWrap.hidden = true
      }
      if (photoPicker) {
        photoPicker.hidden = true
      }
      if (tagsPicker) {
        tagsPicker.hidden = true
      }
      selectedComposeTags.clear()
      for (const chip of root.querySelectorAll<HTMLButtonElement>(
        '[data-compose-tag]'
      )) {
        chip.setAttribute('aria-pressed', 'false')
      }

      updateComposerUI()
      updateStats(root)
      resetAllFilters()
      showToast('Post published')
    },
    { signal }
  )

  searchInput?.addEventListener(
    'input',
    () => {
      query = searchInput.value
      applyFilters()
    },
    { signal }
  )

  root.addEventListener(
    'submit',
    (event) => {
      const target = event.target
      if (!(target instanceof HTMLFormElement)) {
        return
      }
      if (!target.matches('[data-reply-form]')) {
        return
      }
      event.preventDefault()
      const post = target.closest<HTMLElement>('.soc-post')
      const input =
        target.querySelector<HTMLInputElement>('.soc-reply-input')
      const list = post?.querySelector<HTMLElement>('[data-reply-list]')
      const countEl = post?.querySelector<HTMLElement>(
        '[data-count="reply"]'
      )
      if (!post || !input || !list) {
        return
      }
      const text = input.value.trim()
      if (!text) {
        return
      }

      const postId = post.dataset.postId ?? ''
      const reply: StoredReply = {
        id: `r-user-${Date.now()}`,
        text,
        time: 'Just now'
      }
      state.replies[postId] = [...(state.replies[postId] ?? []), reply]
      saveState(state)

      list.append(buildReplyNode(reply))
      input.value = ''
      if (countEl) {
        countEl.textContent = String(
          list.querySelectorAll('.soc-reply').length
        )
      }
      updateStats(root)
      showToast('Reply posted')
    },
    { signal }
  )

  root.addEventListener(
    'click',
    (event) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }

      const tabBtn = target.closest<HTMLButtonElement>('.soc-tab')
      if (tabBtn && tabBtn.dataset.tab) {
        activeTab = tabBtn.dataset.tab as FeedTab
        for (const btn of root.querySelectorAll<HTMLButtonElement>(
          '.soc-tab'
        )) {
          const isActive = btn === tabBtn
          btn.classList.toggle('is-active', isActive)
          btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
        }
        positionGlider(tabsWrap, glider)
        applyFilters()
        return
      }

      if (target.closest('[data-focus-composer]')) {
        composerInput?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
        composerInput?.focus()
        return
      }

      const pickerToggle = target.closest<HTMLButtonElement>(
        '[data-toggle-picker]'
      )
      if (pickerToggle) {
        const kind = pickerToggle.dataset.togglePicker
        if (kind === 'photo' && photoPicker) {
          photoPicker.hidden = !photoPicker.hidden
          if (!photoPicker.hidden && tagsPicker) {
            tagsPicker.hidden = true
          }
        }
        if (kind === 'tags' && tagsPicker) {
          tagsPicker.hidden = !tagsPicker.hidden
          if (!tagsPicker.hidden && photoPicker) {
            photoPicker.hidden = true
          }
        }
        return
      }

      const presetBtn = target.closest<HTMLButtonElement>(
        '[data-preset-src]'
      )
      if (presetBtn && previewWrap && previewImg) {
        attachedPhoto = {
          src: presetBtn.dataset.presetSrc ?? '',
          alt: presetBtn.dataset.presetAlt ?? '',
          caption: presetBtn.dataset.presetCaption ?? ''
        }
        previewImg.src = attachedPhoto.src
        previewImg.alt = attachedPhoto.alt
        previewWrap.hidden = false
        if (photoPicker) {
          photoPicker.hidden = true
        }
        updateComposerUI()
        return
      }

      if (target.closest('#soc-preview-remove')) {
        attachedPhoto = null
        if (previewWrap) {
          previewWrap.hidden = true
        }
        updateComposerUI()
        return
      }

      const composeTag = target.closest<HTMLButtonElement>(
        '[data-compose-tag]'
      )
      if (composeTag?.dataset.composeTag) {
        const tag = composeTag.dataset.composeTag
        const active = !selectedComposeTags.has(tag)
        if (active) {
          selectedComposeTags.add(tag)
        } else {
          selectedComposeTags.delete(tag)
        }
        composeTag.setAttribute('aria-pressed', active ? 'true' : 'false')
        return
      }

      const filterTagBtn =
        target.closest<HTMLButtonElement>('[data-filter-tag]')
      if (filterTagBtn?.dataset.filterTag) {
        const tag = filterTagBtn.dataset.filterTag
        activeTag = activeTag === tag ? null : tag
        activeAuthor = null
        applyFilters()
        return
      }

      const filterAuthorBtn = target.closest<HTMLButtonElement>(
        '[data-filter-author]'
      )
      if (filterAuthorBtn?.dataset.filterAuthor) {
        const authorId = filterAuthorBtn.dataset.filterAuthor
        activeAuthor = activeAuthor === authorId ? null : authorId
        activeTag = null
        applyFilters()
        return
      }

      if (target.closest('#soc-filter-clear')) {
        activeTag = null
        activeAuthor = null
        query = ''
        if (searchInput) {
          searchInput.value = ''
        }
        applyFilters()
        return
      }

      if (target.closest('#soc-empty-reset')) {
        resetAllFilters()
        return
      }

      const followBtn =
        target.closest<HTMLButtonElement>('[data-follow-btn]')
      if (followBtn?.dataset.followBtn) {
        const memberId = followBtn.dataset.followBtn
        const nextFollowing = !followBtn.classList.contains('is-following')
        state.follows[memberId] = nextFollowing
        saveState(state)
        applyFollowState(root, memberId, nextFollowing)
        applyFilters()
        showToast(nextFollowing ? 'Following member' : 'Unfollowed member')
        return
      }

      const pollOpt = target.closest<HTMLButtonElement>('[data-poll-opt]')
      if (pollOpt?.dataset.pollOpt) {
        const pollEl = pollOpt.closest<HTMLElement>('[data-poll]')
        const pollId = pollEl?.dataset.poll
        if (pollEl && pollId) {
          const optionId = pollOpt.dataset.pollOpt
          state.pollVotes[pollId] = optionId
          saveState(state)
          updatePollDisplay(pollEl, optionId)
          showToast('Vote recorded')
        }
        return
      }

      const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code]')
      if (copyBtn) {
        const codeEl = copyBtn
          .closest('.soc-code')
          ?.querySelector<HTMLElement>('code')
        if (codeEl) {
          copyText(codeEl.textContent ?? '')
          const label =
            copyBtn.querySelector<HTMLElement>('[data-copy-label]')
          if (label) {
            label.textContent = 'Copied'
            window.setTimeout(() => {
              label.textContent = 'Copy'
            }, COPY_RESET_MS)
          }
          showToast('Snippet copied')
        }
        return
      }

      const lightboxTrigger = target.closest<HTMLButtonElement>(
        '[data-lightbox-open]'
      )
      if (lightboxTrigger && lightbox) {
        const mediaWrap = lightboxTrigger.closest<HTMLElement>(
          '[data-post-media]'
        )
        const btns = mediaWrap
          ? Array.from(
              mediaWrap.querySelectorAll<HTMLButtonElement>(
                '[data-lightbox-open]'
              )
            )
          : [lightboxTrigger]
        lightboxItems = btns.map((btn) => ({
          src: btn.dataset.src ?? '',
          alt: btn.querySelector('img')?.alt ?? '',
          caption: btn.dataset.caption ?? '',
          meta: btn.dataset.meta ?? '',
          author: btn.dataset.author ?? ''
        }))
        lightboxIndex = Math.max(
          0,
          Number(lightboxTrigger.dataset.photoIndex ?? '0')
        )
        renderLightbox()
        lightbox.showModal()
        return
      }

      if (target.closest('#soc-lb-close')) {
        lightbox?.close()
        return
      }

      if (target === lightbox) {
        lightbox?.close()
        return
      }

      if (target.closest('#soc-lb-prev') && lightboxItems.length > 1) {
        lightboxIndex =
          (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length
        renderLightbox()
        return
      }

      if (target.closest('#soc-lb-next') && lightboxItems.length > 1) {
        lightboxIndex = (lightboxIndex + 1) % lightboxItems.length
        renderLightbox()
        return
      }

      const actionBtn = target.closest<HTMLButtonElement>('[data-action]')
      if (!actionBtn) {
        return
      }
      const post = actionBtn.closest<HTMLElement>('.soc-post')
      const postId = post?.dataset.postId
      if (!post || !postId) {
        return
      }

      const action = actionBtn.dataset.action
      if (action === 'like') {
        const next = post.dataset.liked !== 'true'
        state.likes[postId] = next
        saveState(state)
        applyToggleState(post, 'like', next, true)
      } else if (action === 'repost') {
        const next = post.dataset.reposted !== 'true'
        state.reposts[postId] = next
        saveState(state)
        applyToggleState(post, 'repost', next, true)
        showToast(next ? 'Reposted to your feed' : 'Repost removed')
      } else if (action === 'save') {
        const next = post.dataset.saved !== 'true'
        state.saves[postId] = next
        saveState(state)
        applyToggleState(post, 'save', next, false)
        if (activeTab === 'saved') {
          applyFilters()
        }
        showToast(next ? 'Saved to bookmarks' : 'Removed from saved')
      } else if (action === 'reply-toggle') {
        const drawer = post.querySelector<HTMLElement>(
          '[data-replies-drawer]'
        )
        if (drawer) {
          drawer.hidden = !drawer.hidden
          actionBtn.setAttribute(
            'aria-expanded',
            drawer.hidden ? 'false' : 'true'
          )
          if (!drawer.hidden) {
            drawer.querySelector<HTMLInputElement>('.soc-reply-input')?.focus()
          }
        }
      } else if (action === 'share') {
        const shareUrl = `${window.location.origin}/social#${postId}`
        copyText(shareUrl)
        showToast('Post link copied')
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      if (!root.isConnected) {
        controller.abort()
        return
      }

      if (lightbox?.open) {
        if (event.key === 'ArrowLeft' && lightboxItems.length > 1) {
          lightboxIndex =
            (lightboxIndex - 1 + lightboxItems.length) %
            lightboxItems.length
          renderLightbox()
        } else if (
          event.key === 'ArrowRight' &&
          lightboxItems.length > 1
        ) {
          lightboxIndex = (lightboxIndex + 1) % lightboxItems.length
          renderLightbox()
        }
        return
      }

      const activeTagName = document.activeElement?.tagName
      const isTyping =
        activeTagName === 'INPUT' ||
        activeTagName === 'TEXTAREA' ||
        (document.activeElement instanceof HTMLElement &&
          document.activeElement.isContentEditable)

      if (event.key === '/' && !isTyping && searchInput) {
        event.preventDefault()
        searchInput.focus()
      }
    },
    { signal }
  )
}

if (!socialNavBound) {
  socialNavBound = true
  const win = window as unknown as {
    navigation?: {
      addEventListener: (name: string, handler: () => void) => void
    }
  }
  win.navigation?.addEventListener('navigatesuccess', initSocial)
  window.addEventListener('popstate', initSocial)
}

initSocial()
