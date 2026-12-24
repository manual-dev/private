const STORAGE_KEY = 'social_state_v2'
const MAX_POST_LENGTH = 280
const RING_CIRCUMFERENCE = 2 * Math.PI * 8.5
const COPY_RESET_MS = 1500
const ARRIVAL_DELAY_MS = 4200
const CURRENT_USER_ID = 'nina'
const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g
const AC_TRIGGER_RE = /(?:^|\s)([#@])([a-zA-Z0-9_-]*)$/

type FeedTab = 'for-you' | 'following' | 'media' | 'saved'

interface MemberInfo {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  banner: string
  online: boolean
  illustrated: boolean
  following: boolean
  bio: string
  location: string
  joined: string
  followers: number
  followingCount: number
  website: string
}

interface StoredPhoto {
  src: string
  alt: string
  caption: string
}

interface StoredPoll {
  question: string
  options: { id: string; label: string; votes: number }[]
}

interface StoredQuote {
  authorId: string
  time: string
  text: string
}

interface StoredPost {
  id: string
  text: string
  threadTexts?: string[]
  time: string
  photo?: StoredPhoto
  poll?: StoredPoll
  quote?: StoredQuote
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
  density: 'comfortable' | 'compact'
  arrivalsShown: boolean
}

interface LightboxItem {
  src: string
  alt: string
  caption: string
  meta: string
  author: string
}

interface AcOption {
  value: string
  label: string
  sub: string
}

function emptyState(): SocialState {
  return {
    likes: {},
    reposts: {},
    saves: {},
    follows: {},
    pollVotes: {},
    replies: {},
    posts: [],
    density: 'comfortable',
    arrivalsShown: false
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
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      arrivalsShown: Boolean(parsed.arrivalsShown)
    }
  } catch {
    return emptyState()
  }
}

function saveState(state: SocialState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // WHY: localStorage can throw in restricted contexts; keep UI interactive in memory.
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

function parseMembers(root: HTMLElement): Map<string, MemberInfo> {
  const map = new Map<string, MemberInfo>()
  try {
    const raw = JSON.parse(
      root.dataset.members ?? '[]'
    ) as MemberInfo[]
    for (const member of raw) {
      map.set(member.id, member)
    }
  } catch {
    return map
  }
  return map
}

function parseTopics(root: HTMLElement): string[] {
  try {
    const raw = JSON.parse(root.dataset.topics ?? '[]') as unknown
    return Array.isArray(raw) ? (raw as string[]) : []
  } catch {
    return []
  }
}

function extractTagsFromTexts(texts: string[]): string[] {
  const set = new Set<string>()
  for (const text of texts) {
    TAG_EXTRACT_RE.lastIndex = 0
    let match = TAG_EXTRACT_RE.exec(text)
    while (match) {
      set.add(match[1].toLowerCase())
      match = TAG_EXTRACT_RE.exec(text)
    }
  }
  return Array.from(set)
}

function appendRichText(
  container: HTMLElement,
  text: string,
  members: Map<string, MemberInfo>
): void {
  const parts = text.split(TOKEN_SPLIT_RE)
  for (const part of parts) {
    if (part.startsWith('#') && part.length > 1) {
      const btn = createEl('button', 'soc-inline-token', part)
      btn.type = 'button'
      btn.dataset.filterTag = part.slice(1).toLowerCase()
      container.append(btn)
      continue
    }
    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const hit = Array.from(members.values()).find(
        (m) => m.handle.toLowerCase() === lower
      )
      if (hit) {
        const btn = createEl(
          'button',
          'soc-inline-token soc-inline-mention',
          part
        )
        btn.type = 'button'
        btn.dataset.openProfile = hit.id
        container.append(btn)
        continue
      }
    }
    container.append(document.createTextNode(part))
  }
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
  const selector =
    kind === 'repost'
      ? '[data-action="repost-menu"]'
      : `[data-action="${kind}"]`
  const btn = post.querySelector<HTMLButtonElement>(selector)
  if (btn) {
    btn.classList.toggle(className, nextActive)
    if (kind !== 'repost') {
      btn.setAttribute('aria-pressed', nextActive ? 'true' : 'false')
    }
    if (kind === 'like' && nextActive) {
      btn.classList.remove('is-pop')
      void btn.offsetWidth
      btn.classList.add('is-pop')
    }
  }

  if (kind === 'repost') {
    const label = post.querySelector<HTMLElement>('[data-repost-label]')
    if (label) {
      label.textContent = nextActive ? 'Undo repost' : 'Repost'
    }
  }

  if (adjustCount && kind !== 'save') {
    const countEl = post.querySelector<HTMLElement>(
      `[data-count="${kind}"]`
    )
    if (countEl) {
      const current = Number(countEl.textContent ?? '0')
      countEl.textContent = String(
        Math.max(0, current + (nextActive ? 1 : -1))
      )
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
    total +=
      Number(opt.dataset.baseVotes ?? '0') +
      (opt.dataset.pollOpt === selectedId ? 1 : 0)
  }

  pollEl.dataset.hasVote = selectedId ? 'true' : 'false'
  const totalEl = pollEl.querySelector<HTMLElement>('[data-poll-total]')
  if (totalEl) {
    totalEl.textContent = String(total)
  }

  for (const opt of options) {
    const isSelected = opt.dataset.pollOpt === selectedId
    const count =
      Number(opt.dataset.baseVotes ?? '0') + (isSelected ? 1 : 0)
    const pct = total > 0 ? Math.round((count / total) * 100) : 0
    opt.classList.toggle('is-selected', isSelected)
    opt.style.setProperty('--poll-pct', `${pct}%`)
    const pctEl = opt.querySelector<HTMLElement>('[data-poll-pct]')
    if (pctEl) {
      pctEl.textContent = `${pct}%`
    }
  }
}

function applyFollowState(
  root: HTMLElement,
  memberId: string,
  following: boolean,
  members: Map<string, MemberInfo>
): void {
  const member = members.get(memberId)
  if (member) {
    member.following = following
  }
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

function buildReplyNode(
  reply: StoredReply,
  members: Map<string, MemberInfo>
): HTMLElement {
  const user = members.get(CURRENT_USER_ID)
  const row = createEl('div', 'soc-reply')
  row.dataset.replyId = reply.id

  const spine = createEl('div', 'soc-reply-spine')
  const avBtn = createEl('button', 'soc-author-av')
  avBtn.type = 'button'
  avBtn.dataset.openProfile = CURRENT_USER_ID
  const avWrap = createEl('span', 'soc-av-wrap')
  const img = createEl('img', 'soc-avatar soc-avatar--sm')
  img.src = user?.avatar ?? ''
  img.alt = user?.name ?? 'You'
  avWrap.append(img)
  avBtn.append(avWrap)
  spine.append(avBtn, createEl('span', 'soc-spine-line'))

  const body = createEl('div', 'soc-reply-body')
  const head = createEl('div', 'soc-reply-head')
  const nameBtn = createEl(
    'button',
    'soc-author-name',
    user?.name ?? 'You'
  )
  nameBtn.type = 'button'
  nameBtn.dataset.openProfile = CURRENT_USER_ID
  head.append(
    nameBtn,
    createEl('span', 'soc-handle', user?.handle ?? '@you'),
    createEl('span', 'soc-dot', '·'),
    createEl('span', 'soc-time', reply.time)
  )

  const text = createEl('p', 'soc-reply-text')
  appendRichText(text, reply.text, members)
  body.append(head, text)
  row.append(spine, body)
  return row
}

function buildActionsNode(
  postId: string,
  author: MemberInfo,
  text: string,
  time: string
): HTMLElement {
  const actions = createEl('footer', 'soc-actions')

  const replyBtn = createEl('button', 'soc-act')
  replyBtn.type = 'button'
  replyBtn.dataset.action = 'reply-toggle'
  replyBtn.setAttribute('aria-expanded', 'false')
  const replyCount = createEl('span', undefined, '0')
  replyCount.dataset.count = 'reply'
  replyBtn.append(createIconUse('ph-chat-circle', 16), replyCount)

  const repostWrap = createEl('div', 'soc-repost-wrap')
  const repostBtn = createEl('button', 'soc-act')
  repostBtn.type = 'button'
  repostBtn.dataset.action = 'repost-menu'
  repostBtn.setAttribute('aria-expanded', 'false')
  repostBtn.setAttribute('aria-haspopup', 'menu')
  const repostCount = createEl('span', undefined, '0')
  repostCount.dataset.count = 'repost'
  repostBtn.append(createIconUse('ph-repeat', 16), repostCount)

  const menu = createEl('div', 'soc-menu')
  menu.setAttribute('role', 'menu')
  menu.dataset.repostPopover = ''
  menu.hidden = true

  const rpToggle = createEl('button', 'soc-menu-item')
  rpToggle.type = 'button'
  rpToggle.dataset.action = 'repost-toggle'
  const rpLabel = createEl('span', undefined, 'Repost')
  rpLabel.dataset.repostLabel = ''
  rpToggle.append(createIconUse('ph-repeat', 14), rpLabel)

  const qtBtn = createEl('button', 'soc-menu-item')
  qtBtn.type = 'button'
  qtBtn.dataset.action = 'quote-open'
  qtBtn.dataset.quoteAuthor = author.id
  qtBtn.dataset.quoteTime = time
  qtBtn.dataset.quoteText = text
  qtBtn.append(
    createIconUse('ph-quotes', 14),
    createEl('span', undefined, 'Quote post')
  )
  menu.append(rpToggle, qtBtn)
  repostWrap.append(repostBtn, menu)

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
  shareBtn.dataset.postShare = postId
  shareBtn.append(createIconUse('ph-share-network', 16))

  actions.append(replyBtn, repostWrap, likeBtn, saveBtn, shareBtn)
  return actions
}

function buildUserPostNode(
  post: StoredPost,
  members: Map<string, MemberInfo>
): HTMLElement {
  const user = members.get(CURRENT_USER_ID)
  const fallbackAuthor: MemberInfo = user ?? {
    id: CURRENT_USER_ID,
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'You',
    avatar: '',
    banner: '',
    online: true,
    illustrated: false,
    following: true,
    bio: '',
    location: '',
    joined: '',
    followers: 0,
    followingCount: 0,
    website: ''
  }
  const threadTexts = post.threadTexts ?? []
  const hasThread = threadTexts.length > 0
  const tags = extractTagsFromTexts([post.text, ...threadTexts])

  const article = createEl(
    'article',
    hasThread ? 'soc-post has-thread is-entering' : 'soc-post is-entering'
  )
  article.dataset.postId = post.id
  article.dataset.authorId = CURRENT_USER_ID
  article.dataset.tags = tags.join(',')
  article.dataset.hasMedia = post.photo ? 'true' : 'false'
  article.dataset.following = 'true'
  article.dataset.saved = 'false'
  article.dataset.liked = 'false'
  article.dataset.reposted = 'false'
  article.dataset.arrival = 'false'
  article.dataset.search = [
    fallbackAuthor.name,
    fallbackAuthor.handle,
    post.text,
    ...threadTexts,
    tags.join(' ')
  ]
    .join(' ')
    .toLowerCase()

  const row = createEl('div', 'soc-post-row')
  const spine = createEl('div', 'soc-spine')
  const avBtn = createEl('button', 'soc-author-av')
  avBtn.type = 'button'
  avBtn.dataset.openProfile = CURRENT_USER_ID
  const avWrap = createEl('span', 'soc-av-wrap')
  const avImg = createEl('img', 'soc-avatar soc-avatar--md')
  avImg.src = fallbackAuthor.avatar
  avImg.alt = fallbackAuthor.name
  avWrap.append(avImg, createEl('span', 'soc-online-dot'))
  avBtn.append(avWrap)
  spine.append(avBtn)
  if (hasThread) {
    spine.append(createEl('span', 'soc-spine-line'))
  }

  const main = createEl('div', 'soc-post-main')
  const head = createEl('header', 'soc-post-head')
  const nameBtn = createEl(
    'button',
    'soc-author-name',
    fallbackAuthor.name
  )
  nameBtn.type = 'button'
  nameBtn.dataset.openProfile = CURRENT_USER_ID
  head.append(
    nameBtn,
    createEl('span', 'soc-handle', fallbackAuthor.handle),
    createEl('span', 'soc-dot', '·'),
    createEl('span', 'soc-time', post.time)
  )

  const bodyText = createEl('p', 'soc-post-text')
  appendRichText(bodyText, post.text, members)
  main.append(head, bodyText)

  if (post.photo) {
    const media = createEl('div', 'soc-media soc-media--single')
    media.dataset.postMedia = post.id
    const frame = createEl('div', 'soc-photo-frame')
    const btn = createEl('button', 'soc-photo-btn')
    btn.type = 'button'
    btn.dataset.lightboxOpen = ''
    btn.dataset.postId = post.id
    btn.dataset.photoIndex = '0'
    btn.dataset.src = post.photo.src
    btn.dataset.caption = post.photo.caption
    btn.dataset.alt = post.photo.alt
    btn.dataset.meta = ''
    btn.dataset.author = fallbackAuthor.name
    const img = createEl('img')
    img.src = post.photo.src
    img.alt = post.photo.alt
    btn.append(img)
    frame.append(btn)
    if (post.photo.alt) {
      const altBtn = createEl('button', 'soc-alt-badge', 'ALT')
      altBtn.type = 'button'
      altBtn.dataset.altOpen = ''
      altBtn.dataset.altText = post.photo.alt
      frame.append(altBtn)
    }
    media.append(frame)
    main.append(media)
  }

  if (post.poll) {
    const poll = createEl('div', 'soc-poll')
    poll.dataset.poll = post.id
    poll.dataset.hasVote = 'false'
    const pHead = createEl('div', 'soc-poll-head')
    pHead.append(createEl('span', 'soc-poll-q', post.poll.question))
    const pMeta = createEl('span', 'soc-poll-meta')
    const totalSpan = createEl('span', undefined, '0')
    totalSpan.dataset.pollTotal = ''
    pMeta.append(totalSpan, document.createTextNode(' votes · 24h left'))
    pHead.append(pMeta)

    const opts = createEl('div', 'soc-poll-options')
    for (const option of post.poll.options) {
      const optBtn = createEl('button', 'soc-poll-opt')
      optBtn.type = 'button'
      optBtn.dataset.pollOpt = option.id
      optBtn.dataset.baseVotes = String(option.votes)
      optBtn.append(
        createEl('span', 'soc-poll-fill'),
        createEl('span', 'soc-poll-label', option.label)
      )
      const pct = createEl('span', 'soc-poll-pct', '0%')
      pct.dataset.pollPct = ''
      optBtn.append(pct)
      opts.append(optBtn)
    }
    poll.append(pHead, opts)
    main.append(poll)
  }

  if (post.quote) {
    const qAuthor = members.get(post.quote.authorId)
    if (qAuthor) {
      const bq = createEl('blockquote', 'soc-quote')
      const qHead = createEl('div', 'soc-quote-head')
      const qBtn = createEl('button', 'soc-quote-author')
      qBtn.type = 'button'
      qBtn.dataset.openProfile = qAuthor.id
      const qAvWrap = createEl('span', 'soc-av-wrap')
      const qAv = createEl('img', 'soc-avatar soc-avatar--xs')
      qAv.src = qAuthor.avatar
      qAv.alt = qAuthor.name
      qAvWrap.append(qAv)
      qBtn.append(
        qAvWrap,
        createEl('strong', 'soc-quote-name', qAuthor.name),
        createEl('span', 'soc-quote-handle', qAuthor.handle)
      )
      qHead.append(
        qBtn,
        createEl('span', 'soc-dot', '·'),
        createEl('span', 'soc-quote-time', post.quote.time)
      )
      const qText = createEl('p', 'soc-quote-text')
      appendRichText(qText, post.quote.text, members)
      bq.append(qHead, qText)
      main.append(bq)
    }
  }

  if (!hasThread) {
    main.append(
      buildActionsNode(post.id, fallbackAuthor, post.text, post.time)
    )
  }

  row.append(spine, main)
  article.append(row)

  if (hasThread) {
    const partsWrap = createEl('div', 'soc-thread-parts')
    for (let i = 0; i < threadTexts.length; i += 1) {
      const isLast = i === threadTexts.length - 1
      const pRow = createEl('div', 'soc-post-row soc-thread-part')
      const pSpine = createEl('div', 'soc-spine')
      const pAvWrap = createEl('span', 'soc-av-wrap')
      const pAv = createEl('img', 'soc-avatar soc-avatar--sm')
      pAv.src = fallbackAuthor.avatar
      pAv.alt = fallbackAuthor.name
      pAvWrap.append(pAv)
      pSpine.append(pAvWrap)
      if (!isLast) {
        pSpine.append(createEl('span', 'soc-spine-line'))
      }
      const pMain = createEl('div', 'soc-post-main')
      const pHead = createEl('header', 'soc-post-head')
      pHead.append(
        createEl('button', 'soc-author-name', fallbackAuthor.name),
        createEl(
          'span',
          'soc-thread-index',
          `${i + 2}/${threadTexts.length + 1}`
        ),
        createEl('span', 'soc-dot', '·'),
        createEl('span', 'soc-time', post.time)
      )
      const pText = createEl('p', 'soc-post-text')
      appendRichText(pText, threadTexts[i], members)
      pMain.append(pHead, pText)
      if (isLast) {
        pMain.append(
          buildActionsNode(post.id, fallbackAuthor, post.text, post.time)
        )
      }
      pRow.append(pSpine, pMain)
      partsWrap.append(pRow)
    }
    article.append(partsWrap)
  }

  const repliesSection = createEl('section', 'soc-replies')
  repliesSection.dataset.repliesDrawer = ''
  repliesSection.hidden = true
  const replyList = createEl('div', 'soc-reply-list')
  replyList.dataset.replyList = ''
  const replyForm = createEl('form', 'soc-reply-form')
  replyForm.dataset.replyForm = ''
  const rAvWrap = createEl('span', 'soc-av-wrap')
  const rAv = createEl('img', 'soc-avatar soc-avatar--sm')
  rAv.src = fallbackAuthor.avatar
  rAv.alt = fallbackAuthor.name
  rAvWrap.append(rAv)
  const rInput = createEl('input', 'soc-reply-input')
  rInput.type = 'text'
  rInput.maxLength = 240
  rInput.placeholder = `Reply to ${fallbackAuthor.handle}…`
  const rSubmit = createEl('button', 'soc-reply-submit', 'Reply')
  rSubmit.type = 'submit'
  replyForm.append(rAvWrap, rInput, rSubmit)
  repliesSection.append(replyList, replyForm)
  article.append(repliesSection)

  return article
}

function hydrateState(
  root: HTMLElement,
  state: SocialState,
  members: Map<string, MemberInfo>
): void {
  root.dataset.density = state.density
  const densityBtn =
    root.querySelector<HTMLButtonElement>('#soc-density-toggle')
  densityBtn?.setAttribute(
    'aria-pressed',
    state.density === 'compact' ? 'true' : 'false'
  )

  if (state.arrivalsShown) {
    for (const el of root.querySelectorAll<HTMLElement>(
      '.soc-post[data-arrival="true"]'
    )) {
      el.dataset.arrival = 'false'
      el.hidden = false
    }
  }

  const feed = root.querySelector<HTMLElement>('#soc-feed')
  if (feed) {
    for (let i = state.posts.length - 1; i >= 0; i -= 1) {
      const post = state.posts[i]
      if (post && !feed.querySelector(`[data-post-id="${post.id}"]`)) {
        feed.prepend(buildUserPostNode(post, members))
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
    applyFollowState(root, memberId, following, members)
  }

  for (const [pollId, optionId] of Object.entries(state.pollVotes)) {
    const poll = root.querySelector<HTMLElement>(`[data-poll="${pollId}"]`)
    if (poll) {
      updatePollDisplay(poll, optionId)
    }
  }

  for (const [postId, replyItems] of Object.entries(state.replies)) {
    const post = root.querySelector<HTMLElement>(
      `.soc-post[data-post-id="${postId}"]`
    )
    const list = post?.querySelector<HTMLElement>('[data-reply-list]')
    const countEl = post?.querySelector<HTMLElement>('[data-count="reply"]')
    if (!list) {
      continue
    }
    for (const item of replyItems) {
      if (!list.querySelector(`[data-reply-id="${item.id}"]`)) {
        list.append(buildReplyNode(item, members))
      }
    }
    if (countEl) {
      countEl.textContent = String(
        list.querySelectorAll('.soc-reply').length
      )
    }
  }
}

function copyText(value: string): void {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(value).catch(() => undefined)
  }
}

function switchWorkspaceTheme(themeId: string): boolean {
  const btn = document.querySelector<HTMLButtonElement>(
    `#tp-panel .tp-swatch[value="${themeId}"]`
  )
  if (btn) {
    btn.click()
    return true
  }
  return false
}

function closeOpenMenus(root: HTMLElement): void {
  for (const menu of root.querySelectorAll<HTMLElement>(
    '[data-repost-popover]'
  )) {
    menu.hidden = true
  }
  for (const btn of root.querySelectorAll<HTMLButtonElement>(
    '[data-action="repost-menu"]'
  )) {
    btn.setAttribute('aria-expanded', 'false')
  }
}

function buildAcOptions(
  textarea: HTMLTextAreaElement,
  members: Map<string, MemberInfo>,
  topics: string[]
): { options: AcOption[]; triggerStart: number } | null {
  const pos = textarea.selectionStart ?? textarea.value.length
  const slice = textarea.value.slice(0, pos)
  const match = AC_TRIGGER_RE.exec(slice)
  if (!match) {
    return null
  }
  const symbol = match[1]
  const partial = match[2].toLowerCase()
  const triggerStart = pos - partial.length - 1

  if (symbol === '@') {
    const options = Array.from(members.values())
      .filter(
        (m) =>
          m.handle.slice(1).toLowerCase().startsWith(partial) ||
          m.name.toLowerCase().includes(partial)
      )
      .slice(0, 5)
      .map((m) => ({
        value: m.handle,
        label: m.name,
        sub: m.handle
      }))
    return options.length > 0 ? { options, triggerStart } : null
  }

  const options = topics
    .filter((tag) => tag.startsWith(partial))
    .slice(0, 5)
    .map((tag) => ({
      value: `#${tag}`,
      label: `#${tag}`,
      sub: 'Topic'
    }))
  return options.length > 0 ? { options, triggerStart } : null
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

  const members = parseMembers(root)
  const topics = parseTopics(root)
  const state = loadState()
  hydrateState(root, state, members)

  let activeTab: FeedTab = 'for-you'
  let activeTag: string | null = null
  let activeAuthor: string | null = null
  let mediaView: 'stream' | 'grid' = 'stream'
  let query = ''
  let openProfileId: string | null = null
  let acState: { options: AcOption[]; triggerStart: number; index: number } | null = null

  let modalDrafts: string[] = ['']
  let modalPhoto: StoredPhoto | null = null
  let modalQuote: StoredQuote | null = null
  let modalPollOpen = false
  let lightboxItems: LightboxItem[] = []
  let lightboxIndex = 0

  const tabsWrap = root.querySelector<HTMLElement>('[data-soc-tabs]')
  const glider = root.querySelector<HTMLElement>('[data-soc-glider]')
  const searchInput = root.querySelector<HTMLInputElement>('#soc-search')
  const filterBanner = root.querySelector<HTMLElement>('#soc-filter-banner')
  const filterText = root.querySelector<HTMLElement>('#soc-filter-text')
  const emptyBox = root.querySelector<HTMLElement>('#soc-empty')
  const emptyText = root.querySelector<HTMLElement>('#soc-empty-text')
  const feedEl = root.querySelector<HTMLElement>('#soc-feed')
  const mediaBar = root.querySelector<HTMLElement>('#soc-media-bar')
  const mediaGrid = root.querySelector<HTMLElement>('#soc-media-grid')
  const arrivalPill = root.querySelector<HTMLButtonElement>('#soc-arrival-pill')

  const inlineForm = root.querySelector<HTMLFormElement>('#soc-inline-composer')
  const inlineInput = root.querySelector<HTMLTextAreaElement>('#soc-inline-input')
  const inlineRing = root.querySelector<SVGCircleElement>('#soc-inline-ring')
  const inlineSubmit = root.querySelector<HTMLButtonElement>('#soc-inline-submit')
  const inlineAc = root.querySelector<HTMLElement>('#soc-inline-ac')

  const asideTitle = root.querySelector<HTMLElement>('#soc-aside-title')
  const asideBack = root.querySelector<HTMLButtonElement>('#soc-aside-back')
  const discoverPane = root.querySelector<HTMLElement>('#soc-discover-pane')
  const profilePane = root.querySelector<HTMLElement>('#soc-profile-pane')
  const profBanner = root.querySelector<HTMLElement>('#soc-prof-banner')
  const profAvatar = root.querySelector<HTMLImageElement>('#soc-prof-avatar')
  const profName = root.querySelector<HTMLElement>('#soc-prof-name')
  const profHandle = root.querySelector<HTMLElement>('#soc-prof-handle')
  const profBio = root.querySelector<HTMLElement>('#soc-prof-bio')
  const profMeta = root.querySelector<HTMLElement>('#soc-prof-meta')
  const profFollowing = root.querySelector<HTMLElement>('#soc-prof-following')
  const profFollowers = root.querySelector<HTMLElement>('#soc-prof-followers')
  const profFollowBtn = root.querySelector<HTMLButtonElement>('#soc-prof-follow')

  const composeDialog = root.querySelector<HTMLDialogElement>('#soc-compose-dialog')
  const modalForm = root.querySelector<HTMLFormElement>('#soc-modal-form')
  const modalTitle = root.querySelector<HTMLElement>('#soc-modal-title')
  const modalSubmit = root.querySelector<HTMLButtonElement>('#soc-modal-submit')
  const threadDraftsEl = root.querySelector<HTMLElement>('#soc-thread-drafts')
  const quoteDraft = root.querySelector<HTMLElement>('#soc-quote-draft')
  const qdName = root.querySelector<HTMLElement>('#soc-qd-name')
  const qdHandle = root.querySelector<HTMLElement>('#soc-qd-handle')
  const qdTime = root.querySelector<HTMLElement>('#soc-qd-time')
  const qdText = root.querySelector<HTMLElement>('#soc-qd-text')
  const photoDraft = root.querySelector<HTMLElement>('#soc-photo-draft')
  const pdImg = root.querySelector<HTMLImageElement>('#soc-pd-img')
  const pdAlt = root.querySelector<HTMLInputElement>('#soc-pd-alt')
  const photoDrawer = root.querySelector<HTMLElement>('#soc-photo-drawer')
  const photoUrlInput = root.querySelector<HTMLInputElement>('#soc-photo-url')
  const pollBuilder = root.querySelector<HTMLElement>('#soc-poll-builder')
  const pollQInput = root.querySelector<HTMLInputElement>('#soc-pb-q')

  const altPop = root.querySelector<HTMLElement>('#soc-alt-popover')
  const altPopText = root.querySelector<HTMLElement>('#soc-alt-pop-text')

  const lightbox = root.querySelector<HTMLDialogElement>('#soc-lightbox')
  const lbImg = root.querySelector<HTMLImageElement>('#soc-lb-img')
  const lbAuthor = root.querySelector<HTMLElement>('#soc-lb-author')
  const lbMeta = root.querySelector<HTMLElement>('#soc-lb-meta')
  const lbCounter = root.querySelector<HTMLElement>('#soc-lb-counter')
  const lbCaption = root.querySelector<HTMLElement>('#soc-lb-caption')
  const lbAlt = root.querySelector<HTMLElement>('#soc-lb-alt')
  const lbPrev = root.querySelector<HTMLButtonElement>('#soc-lb-prev')
  const lbNext = root.querySelector<HTMLButtonElement>('#soc-lb-next')

  const applyFilters = (): void => {
    const isMediaGrid = activeTab === 'media' && mediaView === 'grid'
    if (mediaBar) {
      mediaBar.hidden = activeTab !== 'media'
    }
    if (mediaGrid) {
      mediaGrid.hidden = !isMediaGrid
    }
    if (feedEl) {
      feedEl.hidden = isMediaGrid
    }

    const posts = Array.from(root.querySelectorAll<HTMLElement>('.soc-post'))
    const normalizedQuery = query.trim().toLowerCase()
    let visibleCount = 0

    for (const post of posts) {
      if (post.dataset.arrival === 'true') {
        post.hidden = true
        continue
      }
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

    for (const row of root.querySelectorAll<HTMLButtonElement>('.soc-topic-row')) {
      row.classList.toggle(
        'is-selected',
        Boolean(activeTag && row.dataset.filterTag === activeTag)
      )
    }

    const parts: string[] = []
    if (activeTag) {
      parts.push(`#${activeTag}`)
    }
    if (activeAuthor) {
      parts.push(members.get(activeAuthor)?.name ?? `@${activeAuthor}`)
    }
    if (normalizedQuery) {
      parts.push(`"${query.trim()}"`)
    }
    if (filterBanner && filterText) {
      if (parts.length > 0 && !isMediaGrid) {
        filterBanner.hidden = false
        filterText.textContent = `${parts.join(' · ')} · ${visibleCount} ${visibleCount === 1 ? 'note' : 'notes'}`
      } else {
        filterBanner.hidden = true
      }
    }

    if (emptyBox && emptyText) {
      emptyBox.hidden = isMediaGrid || visibleCount > 0
      emptyText.textContent =
        activeTab === 'saved'
          ? 'No bookmarked notes yet.'
          : 'No notes match this view yet.'
    }
  }

  const updateInlineUI = (): void => {
    if (!inlineInput) {
      return
    }
    inlineInput.style.height = 'auto'
    inlineInput.style.height = `${Math.min(220, Math.max(36, inlineInput.scrollHeight))}px`
    const length = inlineInput.value.length
    if (inlineRing) {
      const ratio = Math.min(1, length / MAX_POST_LENGTH)
      inlineRing.style.strokeDashoffset = String(
        RING_CIRCUMFERENCE * (1 - ratio)
      )
      inlineRing.setAttribute(
        'stroke',
        MAX_POST_LENGTH - length <= 20 ? 'var(--del)' : 'var(--accent)'
      )
    }
    if (inlineSubmit) {
      inlineSubmit.disabled = inlineInput.value.trim().length === 0
    }
  }

  const hideAc = (): void => {
    acState = null
    if (inlineAc) {
      inlineAc.hidden = true
    }
  }

  const renderAc = (): void => {
    if (!inlineInput || !inlineAc) {
      return
    }
    const found = buildAcOptions(inlineInput, members, topics)
    if (!found) {
      hideAc()
      return
    }
    acState = { ...found, index: 0 }
    inlineAc.replaceChildren()
    for (let i = 0; i < found.options.length; i += 1) {
      const opt = found.options[i]
      const btn = createEl(
        'button',
        i === 0 ? 'soc-ac-item is-active' : 'soc-ac-item'
      )
      btn.type = 'button'
      btn.dataset.acValue = opt.value
      btn.append(
        createEl('span', undefined, opt.label),
        createEl('span', 'soc-ac-sub', opt.sub)
      )
      inlineAc.append(btn)
    }
    inlineAc.hidden = false
  }

  const applyAcValue = (value: string): void => {
    if (!inlineInput || !acState) {
      return
    }
    const pos = inlineInput.selectionStart ?? inlineInput.value.length
    const before = inlineInput.value.slice(0, acState.triggerStart)
    const after = inlineInput.value.slice(pos)
    const insertion = `${value} `
    inlineInput.value = `${before}${insertion}${after}`
    const nextPos = before.length + insertion.length
    inlineInput.focus()
    inlineInput.setSelectionRange(nextPos, nextPos)
    hideAc()
    updateInlineUI()
  }

  const renderProfile = (memberId: string): void => {
    const member = members.get(memberId)
    if (
      !member ||
      !discoverPane ||
      !profilePane ||
      !asideTitle ||
      !asideBack ||
      !profBanner ||
      !profAvatar ||
      !profName ||
      !profHandle ||
      !profBio ||
      !profMeta ||
      !profFollowing ||
      !profFollowers ||
      !profFollowBtn
    ) {
      return
    }
    openProfileId = memberId
    discoverPane.hidden = true
    profilePane.hidden = false
    asideBack.hidden = false
    asideTitle.textContent = member.name

    profBanner.style.backgroundImage = `url("${member.banner}")`
    profAvatar.src = member.avatar
    profAvatar.alt = member.name
    profName.textContent = member.name
    profHandle.textContent = `${member.handle}${member.role && member.role !== 'You' ? ` · ${member.role}` : ''}`
    profBio.textContent = member.bio
    profMeta.textContent = `${member.location} · Joined ${member.joined}${member.website ? ` · ${member.website}` : ''}`
    profFollowing.textContent = String(member.followingCount)
    profFollowers.textContent = String(
      member.followers + (member.following ? 1 : 0)
    )

    profFollowBtn.hidden = memberId === CURRENT_USER_ID
    profFollowBtn.dataset.followBtn = memberId
    profFollowBtn.classList.toggle('is-following', member.following)
    profFollowBtn.setAttribute(
      'aria-pressed',
      member.following ? 'true' : 'false'
    )
    profFollowBtn.textContent = member.following ? 'Following' : 'Follow'

    const asideEl = root.querySelector<HTMLElement>('#window-aside')
    const windowEl = root.querySelector<HTMLElement>('#window')
    if (window.innerWidth <= 1080) {
      asideEl?.setAttribute('data-drawer', 'true')
      const scrim = document.querySelector<HTMLElement>('#window-scrim')
      if (scrim) {
        scrim.hidden = false
      }
    } else if (windowEl?.dataset.asideCollapsed === 'true') {
      windowEl.dataset.asideCollapsed = 'false'
    }
  }

  const showDiscover = (): void => {
    openProfileId = null
    if (discoverPane) {
      discoverPane.hidden = false
    }
    if (profilePane) {
      profilePane.hidden = true
    }
    if (asideBack) {
      asideBack.hidden = true
    }
    if (asideTitle) {
      asideTitle.textContent = 'Discover'
    }
  }

  const updateModalSubmit = (): void => {
    if (!modalSubmit) {
      return
    }
    const hasText = modalDrafts.some((t) => t.trim().length > 0)
    const hasPoll =
      modalPollOpen &&
      Boolean(pollQInput?.value.trim()) &&
      Array.from(
        root.querySelectorAll<HTMLInputElement>('[data-pb-opt]')
      ).filter((i) => i.value.trim()).length >= 2
    modalSubmit.disabled = !hasText && !modalPhoto && !hasPoll && !modalQuote
  }

  const renderModalDrafts = (): void => {
    if (!threadDraftsEl) {
      return
    }
    const me = members.get(CURRENT_USER_ID)
    threadDraftsEl.replaceChildren()
    for (let i = 0; i < modalDrafts.length; i += 1) {
      const seg = createEl('div', 'soc-draft-seg')
      const spine = createEl('div', 'soc-spine')
      const avWrap = createEl('span', 'soc-av-wrap')
      const av = createEl(
        'img',
        i === 0 ? 'soc-avatar soc-avatar--md' : 'soc-avatar soc-avatar--sm'
      )
      av.src = me?.avatar ?? ''
      av.alt = me?.name ?? 'You'
      avWrap.append(av)
      spine.append(avWrap, createEl('span', 'soc-spine-line'))

      const main = createEl('div', 'soc-draft-main')
      const head = createEl('div', 'soc-draft-head')
      head.append(
        createEl(
          'strong',
          undefined,
          i === 0
            ? me?.name ?? 'You'
            : `Part ${i + 1} of ${modalDrafts.length}`
        )
      )
      if (i > 0) {
        const rm = createEl('button', 'soc-draft-remove', 'Remove')
        rm.type = 'button'
        rm.dataset.removeDraft = String(i)
        head.append(rm)
      }

      const ta = createEl('textarea', 'soc-draft-textarea')
      ta.maxLength = MAX_POST_LENGTH
      ta.value = modalDrafts[i]
      ta.dataset.draftIndex = String(i)
      ta.placeholder =
        i === 0
          ? 'Start a note or thread — use #topic or @mention inline…'
          : 'Continue your thought…'
      main.append(head, ta)
      seg.append(spine, main)
      threadDraftsEl.append(seg)
    }
    if (modalTitle) {
      modalTitle.textContent = modalQuote
        ? 'Quote note'
        : modalDrafts.length > 1
          ? `New thread (${modalDrafts.length})`
          : 'New note'
    }
    updateModalSubmit()
  }

  const openComposerModal = (
    mode?: string,
    quote?: StoredQuote
  ): void => {
    modalDrafts = mode === 'thread' ? ['', ''] : ['']
    modalPhoto = null
    modalQuote = quote ?? null
    modalPollOpen = mode === 'poll'
    if (photoDraft) {
      photoDraft.hidden = true
    }
    if (photoDrawer) {
      photoDrawer.hidden = mode !== 'photo'
    }
    if (pollBuilder) {
      pollBuilder.hidden = !modalPollOpen
    }
    if (pdAlt) {
      pdAlt.value = ''
    }
    if (pollQInput) {
      pollQInput.value = ''
    }
    for (const opt of root.querySelectorAll<HTMLInputElement>('[data-pb-opt]')) {
      opt.value = ''
    }
    if (quoteDraft) {
      if (modalQuote) {
        const qAuthor = members.get(modalQuote.authorId)
        if (qdName) {
          qdName.textContent = qAuthor?.name ?? modalQuote.authorId
        }
        if (qdHandle) {
          qdHandle.textContent = qAuthor?.handle ?? ''
        }
        if (qdTime) {
          qdTime.textContent = modalQuote.time
        }
        if (qdText) {
          qdText.textContent = modalQuote.text
        }
        quoteDraft.hidden = false
      } else {
        quoteDraft.hidden = true
      }
    }
    renderModalDrafts()
    composeDialog?.showModal()
    threadDraftsEl?.querySelector<HTMLTextAreaElement>('textarea')?.focus()
  }

  const renderLightbox = (): void => {
    const item = lightboxItems[lightboxIndex]
    if (!item || !lbImg || !lbAuthor || !lbMeta || !lbCounter || !lbCaption || !lbAlt) {
      return
    }
    lbImg.src = item.src
    lbImg.alt = item.alt
    lbAuthor.textContent = item.author
    lbMeta.textContent = item.meta
    lbCounter.textContent =
      lightboxItems.length > 1
        ? `${lightboxIndex + 1} / ${lightboxItems.length}`
        : ''
    lbCaption.textContent = item.caption
    lbAlt.textContent = item.alt ? `ALT: ${item.alt}` : ''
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
    for (const btn of root.querySelectorAll<HTMLButtonElement>('.soc-tab')) {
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

  if (!state.arrivalsShown && arrivalPill) {
    const arrivalTimer = window.setTimeout(() => {
      if (root.isConnected && !state.arrivalsShown) {
        arrivalPill.hidden = false
      }
    }, ARRIVAL_DELAY_MS)
    signal.addEventListener(
      'abort',
      () => window.clearTimeout(arrivalTimer),
      { once: true }
    )
  }

  applyFilters()
  updateInlineUI()

  inlineInput?.addEventListener(
    'input',
    () => {
      updateInlineUI()
      renderAc()
    },
    { signal }
  )

  inlineInput?.addEventListener(
    'keydown',
    (event) => {
      if (acState && inlineAc && !inlineAc.hidden) {
        const items = Array.from(
          inlineAc.querySelectorAll<HTMLButtonElement>('.soc-ac-item')
        )
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          acState.index = (acState.index + 1) % items.length
          for (let i = 0; i < items.length; i += 1) {
            items[i].classList.toggle('is-active', i === acState.index)
          }
          return
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          acState.index =
            (acState.index - 1 + items.length) % items.length
          for (let i = 0; i < items.length; i += 1) {
            items[i].classList.toggle('is-active', i === acState.index)
          }
          return
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault()
          const picked = acState.options[acState.index]
          if (picked) {
            applyAcValue(picked.value)
          }
          return
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          hideAc()
          return
        }
      }

      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        inlineForm?.requestSubmit()
      }
    },
    { signal }
  )

  inlineForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      if (!inlineInput || !feedEl) {
        return
      }
      const text = inlineInput.value.trim()
      if (!text) {
        return
      }
      const newPost: StoredPost = {
        id: `p-user-${Date.now()}`,
        text,
        time: 'Just now'
      }
      state.posts.unshift(newPost)
      saveState(state)
      feedEl.prepend(buildUserPostNode(newPost, members))
      inlineInput.value = ''
      hideAc()
      updateInlineUI()
      resetAllFilters()
      showToast('Note published')
    },
    { signal }
  )

  threadDraftsEl?.addEventListener(
    'input',
    (event) => {
      const target = event.target
      if (target instanceof HTMLTextAreaElement && target.dataset.draftIndex) {
        modalDrafts[Number(target.dataset.draftIndex)] = target.value
        updateModalSubmit()
      }
    },
    { signal }
  )

  pollQInput?.addEventListener('input', updateModalSubmit, { signal })
  root
    .querySelector('#soc-poll-builder')
    ?.addEventListener('input', updateModalSubmit, { signal })

  modalForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      if (!feedEl) {
        return
      }
      const cleanDrafts = modalDrafts
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
      const primary = cleanDrafts[0] ?? ''
      const rest = cleanDrafts.slice(1)

      let poll: StoredPoll | undefined
      if (modalPollOpen && pollQInput?.value.trim()) {
        const optionLabels = Array.from(
          root.querySelectorAll<HTMLInputElement>('[data-pb-opt]')
        )
          .map((i) => i.value.trim())
          .filter(Boolean)
        if (optionLabels.length >= 2) {
          poll = {
            question: pollQInput.value.trim(),
            options: optionLabels.map((label, idx) => ({
              id: `opt-${idx}`,
              label,
              votes: 0
            }))
          }
        }
      }

      if (!primary && !modalPhoto && !poll && !modalQuote) {
        return
      }

      const photo: StoredPhoto | undefined = modalPhoto
        ? {
            src: modalPhoto.src,
            caption: modalPhoto.caption,
            alt: pdAlt?.value.trim() || modalPhoto.alt
          }
        : undefined

      const newPost: StoredPost = {
        id: `p-user-${Date.now()}`,
        text: primary,
        threadTexts: rest.length > 0 ? rest : undefined,
        time: 'Just now',
        photo,
        poll,
        quote: modalQuote ?? undefined
      }

      state.posts.unshift(newPost)
      saveState(state)
      feedEl.prepend(buildUserPostNode(newPost, members))
      composeDialog?.close()
      resetAllFilters()
      showToast(rest.length > 0 ? 'Thread published' : 'Note published')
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
      if (!(target instanceof HTMLFormElement) || !target.matches('[data-reply-form]')) {
        return
      }
      event.preventDefault()
      const post = target.closest<HTMLElement>('.soc-post')
      const input = target.querySelector<HTMLInputElement>('.soc-reply-input')
      const list = post?.querySelector<HTMLElement>('[data-reply-list]')
      const countEl = post?.querySelector<HTMLElement>('[data-count="reply"]')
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
      list.append(buildReplyNode(reply, members))
      input.value = ''
      if (countEl) {
        countEl.textContent = String(
          list.querySelectorAll('.soc-reply').length
        )
      }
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

      const acItem = target.closest<HTMLButtonElement>('[data-ac-value]')
      if (acItem?.dataset.acValue) {
        applyAcValue(acItem.dataset.acValue)
        return
      }

      if (!target.closest('.soc-repost-wrap')) {
        closeOpenMenus(root)
      }

      const tabBtn = target.closest<HTMLButtonElement>('.soc-tab')
      if (tabBtn?.dataset.tab) {
        activeTab = tabBtn.dataset.tab as FeedTab
        for (const btn of root.querySelectorAll<HTMLButtonElement>('.soc-tab')) {
          const isActive = btn === tabBtn
          btn.classList.toggle('is-active', isActive)
          btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
        }
        positionGlider(tabsWrap, glider)
        applyFilters()
        return
      }

      const mediaViewBtn =
        target.closest<HTMLButtonElement>('[data-media-view]')
      if (mediaViewBtn?.dataset.mediaView) {
        mediaView = mediaViewBtn.dataset.mediaView as 'stream' | 'grid'
        for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-media-view]')) {
          const active = btn === mediaViewBtn
          btn.classList.toggle('is-active', active)
          btn.setAttribute('aria-pressed', active ? 'true' : 'false')
        }
        applyFilters()
        return
      }

      if (target.closest('#soc-density-toggle')) {
        const next =
          state.density === 'compact' ? 'comfortable' : 'compact'
        state.density = next
        saveState(state)
        root.dataset.density = next
        root
          .querySelector('#soc-density-toggle')
          ?.setAttribute(
            'aria-pressed',
            next === 'compact' ? 'true' : 'false'
          )
        showToast(next === 'compact' ? 'Compact view' : 'Comfortable view')
        return
      }

      if (target.closest('#soc-arrival-pill')) {
        state.arrivalsShown = true
        saveState(state)
        if (arrivalPill) {
          arrivalPill.hidden = true
        }
        for (const el of root.querySelectorAll<HTMLElement>(
          '.soc-post[data-arrival="true"]'
        )) {
          el.dataset.arrival = 'false'
          el.classList.add('is-entering')
          el.hidden = false
        }
        applyFilters()
        root.querySelector<HTMLElement>('.window-body')?.scrollTo({
          top: 0,
          behavior: 'smooth'
        })
        return
      }

      const openCompBtn = target.closest<HTMLButtonElement>(
        '[data-open-composer]'
      )
      if (openCompBtn) {
        openComposerModal(openCompBtn.dataset.openComposer)
        return
      }

      if (target.closest('#soc-modal-close') || target === composeDialog) {
        composeDialog?.close()
        return
      }

      if (target.closest('#soc-add-thread-btn')) {
        modalDrafts.push('')
        renderModalDrafts()
        const all =
          threadDraftsEl?.querySelectorAll<HTMLTextAreaElement>('textarea')
        all?.[all.length - 1]?.focus()
        return
      }

      const rmDraft = target.closest<HTMLButtonElement>('[data-remove-draft]')
      if (rmDraft?.dataset.removeDraft) {
        modalDrafts.splice(Number(rmDraft.dataset.removeDraft), 1)
        renderModalDrafts()
        return
      }

      if (target.closest('#soc-qd-remove')) {
        modalQuote = null
        if (quoteDraft) {
          quoteDraft.hidden = true
        }
        renderModalDrafts()
        return
      }

      if (target.closest('#soc-modal-photo-btn') && photoDrawer) {
        photoDrawer.hidden = !photoDrawer.hidden
        return
      }

      if (target.closest('#soc-modal-poll-btn') && pollBuilder) {
        modalPollOpen = !modalPollOpen
        pollBuilder.hidden = !modalPollOpen
        updateModalSubmit()
        return
      }

      if (target.closest('#soc-poll-remove') && pollBuilder) {
        modalPollOpen = false
        pollBuilder.hidden = true
        updateModalSubmit()
        return
      }

      const modalPreset = target.closest<HTMLButtonElement>(
        '[data-modal-preset-src]'
      )
      if (modalPreset && photoDraft && pdImg) {
        modalPhoto = {
          src: modalPreset.dataset.modalPresetSrc ?? '',
          alt: modalPreset.dataset.modalPresetAlt ?? '',
          caption: modalPreset.dataset.modalPresetCaption ?? ''
        }
        pdImg.src = modalPhoto.src
        pdImg.alt = modalPhoto.alt
        if (pdAlt) {
          pdAlt.value = modalPhoto.alt
        }
        photoDraft.hidden = false
        if (photoDrawer) {
          photoDrawer.hidden = true
        }
        updateModalSubmit()
        return
      }

      if (target.closest('#soc-photo-url-add') && photoUrlInput && photoDraft && pdImg) {
        const url = photoUrlInput.value.trim()
        if (url.startsWith('https://') || url.startsWith('http://')) {
          modalPhoto = { src: url, alt: '', caption: '' }
          pdImg.src = url
          pdImg.alt = ''
          if (pdAlt) {
            pdAlt.value = ''
          }
          photoUrlInput.value = ''
          photoDraft.hidden = false
          if (photoDrawer) {
            photoDrawer.hidden = true
          }
          updateModalSubmit()
        }
        return
      }

      if (target.closest('#soc-pd-remove') && photoDraft) {
        modalPhoto = null
        photoDraft.hidden = true
        updateModalSubmit()
        return
      }

      const themeSwatch = target.closest<HTMLButtonElement>(
        '[data-theme-switch]'
      )
      if (themeSwatch?.dataset.themeSwitch) {
        const id = themeSwatch.dataset.themeSwitch
        if (switchWorkspaceTheme(id)) {
          showToast(`Previewing ${themeSwatch.querySelector('.soc-swatch-name')?.textContent ?? id}`)
        }
        return
      }

      const altTrigger = target.closest<HTMLButtonElement>('[data-alt-open]')
      if (altTrigger && altPop && altPopText) {
        altPopText.textContent = altTrigger.dataset.altText ?? ''
        altPop.hidden = false
        return
      }

      if (target.closest('#soc-alt-pop-close') && altPop) {
        altPop.hidden = true
        return
      }

      const profileTrigger = target.closest<HTMLButtonElement>(
        '[data-open-profile]'
      )
      if (profileTrigger?.dataset.openProfile) {
        renderProfile(profileTrigger.dataset.openProfile)
        return
      }

      if (target.closest('#soc-aside-back')) {
        showDiscover()
        return
      }

      if (target.closest('#soc-prof-show-posts') && openProfileId) {
        activeAuthor = openProfileId
        activeTag = null
        root.querySelector('#soc-prof-show-posts')?.classList.add('is-active')
        root.querySelector('#soc-prof-clear')?.classList.remove('is-active')
        applyFilters()
        return
      }

      if (target.closest('#soc-prof-clear')) {
        activeAuthor = null
        root.querySelector('#soc-prof-show-posts')?.classList.remove('is-active')
        root.querySelector('#soc-prof-clear')?.classList.add('is-active')
        applyFilters()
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
        applyFollowState(root, memberId, nextFollowing, members)
        if (openProfileId === memberId && profFollowers) {
          const m = members.get(memberId)
          if (m) {
            profFollowers.textContent = String(
              m.followers + (nextFollowing ? 1 : 0)
            )
          }
        }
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
          alt: btn.dataset.alt ?? btn.querySelector('img')?.alt ?? '',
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

      if (target.closest('#soc-lb-close') || target === lightbox) {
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
      if (action === 'repost-menu') {
        const menu = actionBtn
          .closest('.soc-repost-wrap')
          ?.querySelector<HTMLElement>('[data-repost-popover]')
        if (menu) {
          const willOpen = menu.hidden
          closeOpenMenus(root)
          menu.hidden = !willOpen
          actionBtn.setAttribute(
            'aria-expanded',
            willOpen ? 'true' : 'false'
          )
        }
      } else if (action === 'repost-toggle') {
        const next = post.dataset.reposted !== 'true'
        state.reposts[postId] = next
        saveState(state)
        applyToggleState(post, 'repost', next, true)
        closeOpenMenus(root)
        showToast(next ? 'Reposted' : 'Repost removed')
      } else if (action === 'quote-open') {
        closeOpenMenus(root)
        openComposerModal(undefined, {
          authorId: actionBtn.dataset.quoteAuthor ?? '',
          time: actionBtn.dataset.quoteTime ?? '',
          text: actionBtn.dataset.quoteText ?? ''
        })
      } else if (action === 'like') {
        const next = post.dataset.liked !== 'true'
        state.likes[postId] = next
        saveState(state)
        applyToggleState(post, 'like', next, true)
      } else if (action === 'save') {
        const next = post.dataset.saved !== 'true'
        state.saves[postId] = next
        saveState(state)
        applyToggleState(post, 'save', next, false)
        if (activeTab === 'saved') {
          applyFilters()
        }
        showToast(next ? 'Saved to bookmarks' : 'Bookmark removed')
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
            drawer
              .querySelector<HTMLInputElement>('.soc-reply-input')
              ?.focus()
          }
        }
      } else if (action === 'share') {
        copyText(`${window.location.origin}/social#${postId}`)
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
      if (event.key === 'Escape') {
        closeOpenMenus(root)
        if (altPop && !altPop.hidden) {
          altPop.hidden = true
        }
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
      if (composeDialog?.open) {
        return
      }

      const activeTagName = document.activeElement?.tagName
      const isTyping =
        activeTagName === 'INPUT' ||
        activeTagName === 'TEXTAREA' ||
        (document.activeElement instanceof HTMLElement &&
          document.activeElement.isContentEditable)
      if (isTyping) {
        return
      }
      if (event.key === '/' && searchInput) {
        event.preventDefault()
        searchInput.focus()
      } else if (
        event.key.toLowerCase() === 'n' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault()
        openComposerModal()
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
