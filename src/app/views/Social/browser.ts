import { applyShellTheme, showShellToast } from '../Shell/browser.ts'
import { openWindowAside } from '../Window/browser.ts'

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
  showShellToast(message)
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
  applyShellTheme(themeId)
  return true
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

interface SocialRuntime {
  root: HTMLElement
  members: Map<string, MemberInfo>
  topics: string[]
  state: SocialState
  activeTab: FeedTab
  activeTag: string | null
  activeAuthor: string | null
  mediaView: 'stream' | 'grid'
  query: string
  openProfileId: string | null
  acState: { options: AcOption[]; triggerStart: number; index: number } | null
  modalDrafts: string[]
  modalPhoto: StoredPhoto | null
  modalQuote: StoredQuote | null
  modalPollOpen: boolean
  lightboxItems: LightboxItem[]
  lightboxIndex: number
  tabsWrap: HTMLElement | null
  glider: HTMLElement | null
  searchInput: HTMLInputElement | null
  filterBanner: HTMLElement | null
  filterText: HTMLElement | null
  emptyBox: HTMLElement | null
  emptyText: HTMLElement | null
  feedEl: HTMLElement | null
  mediaBar: HTMLElement | null
  mediaGrid: HTMLElement | null
  arrivalPill: HTMLButtonElement | null
  inlineForm: HTMLFormElement | null
  inlineInput: HTMLTextAreaElement | null
  inlineRing: SVGCircleElement | null
  inlineSubmit: HTMLButtonElement | null
  inlineAc: HTMLElement | null
  asideTitle: HTMLElement | null
  asideBack: HTMLButtonElement | null
  discoverPane: HTMLElement | null
  profilePane: HTMLElement | null
  profBanner: HTMLElement | null
  profAvatar: HTMLImageElement | null
  profName: HTMLElement | null
  profHandle: HTMLElement | null
  profBio: HTMLElement | null
  profMeta: HTMLElement | null
  profFollowing: HTMLElement | null
  profFollowers: HTMLElement | null
  profFollowBtn: HTMLButtonElement | null
  composeDialog: HTMLDialogElement | null
  modalTitle: HTMLElement | null
  modalSubmit: HTMLButtonElement | null
  threadDraftsEl: HTMLElement | null
  quoteDraft: HTMLElement | null
  qdName: HTMLElement | null
  qdHandle: HTMLElement | null
  qdTime: HTMLElement | null
  qdText: HTMLElement | null
  photoDraft: HTMLElement | null
  pdImg: HTMLImageElement | null
  pdAlt: HTMLInputElement | null
  photoDrawer: HTMLElement | null
  photoUrlInput: HTMLInputElement | null
  pollBuilder: HTMLElement | null
  pollQInput: HTMLInputElement | null
  altPop: HTMLElement | null
  altPopText: HTMLElement | null
  lightbox: HTMLDialogElement | null
  lbImg: HTMLImageElement | null
  lbAuthor: HTMLElement | null
  lbMeta: HTMLElement | null
  lbCounter: HTMLElement | null
  lbCaption: HTMLElement | null
  lbAlt: HTMLElement | null
  lbPrev: HTMLButtonElement | null
  lbNext: HTMLButtonElement | null
  applyFilters: () => void
  updateInlineUI: () => void
  hideAc: () => void
  renderAc: () => void
  applyAcValue: (value: string) => void
  renderProfile: (memberId: string) => void
  showDiscover: () => void
  updateModalSubmit: () => void
  renderModalDrafts: () => void
  openComposerModal: (mode?: string, quote?: StoredQuote) => void
  renderLightbox: () => void
  resetAllFilters: () => void
}

let socialActiveController: AbortController | null = null
let activeSocial: SocialRuntime | null = null
let socialNavBound = false

export function onAcListClick(ev: Event): void {
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-ac-value]'
  )
  if (activeSocial && btn?.dataset.acValue) {
    activeSocial.applyAcValue(btn.dataset.acValue)
  }
}

export function onDraftsClick(ev: Event): void {
  const rt = activeSocial
  const btn = (ev.target as Element | null)?.closest<HTMLElement>(
    '[data-remove-draft]'
  )
  const idx = btn?.dataset.removeDraft
  if (!rt || idx === undefined) {
    return
  }
  rt.modalDrafts.splice(Number(idx), 1)
  rt.renderModalDrafts()
}

export function onDraftsInput(ev: Event): void {
  const rt = activeSocial
  const target = (ev.target as Element | null)?.closest<HTMLTextAreaElement>(
    '[data-draft-index]'
  )
  if (!rt || !target?.dataset.draftIndex) {
    return
  }
  rt.modalDrafts[Number(target.dataset.draftIndex)] = target.value
  rt.updateModalSubmit()
}

export function onFeedClick(ev: Event): void {
  const target = ev.target as Element | null
  if (!target) {
    return
  }
  const actionBtn = target.closest<HTMLButtonElement>('[data-action]')
  if (actionBtn) {
    handlePostAction(actionBtn, ev)
    return
  }
  const pollBtn = target.closest<HTMLButtonElement>('[data-poll-opt]')
  if (pollBtn) {
    handlePollOpt(pollBtn)
    return
  }
  const altBtn = target.closest<HTMLButtonElement>('[data-alt-open]')
  if (altBtn) {
    handleAltOpen(altBtn)
    return
  }
  const lbBtn = target.closest<HTMLButtonElement>('[data-lightbox-open]')
  if (lbBtn) {
    handleLightboxOpen(lbBtn)
    return
  }
  const profileBtn = target.closest<HTMLElement>('[data-open-profile]')
  if (profileBtn?.dataset.openProfile) {
    activeSocial?.renderProfile(profileBtn.dataset.openProfile)
    return
  }
  const tagBtn = target.closest<HTMLElement>('[data-filter-tag]')
  if (tagBtn?.dataset.filterTag) {
    handleFilterTag(tagBtn.dataset.filterTag)
    return
  }
  const copyBtn = target.closest<HTMLButtonElement>('[data-copy-code]')
  if (copyBtn) {
    handleCopyCode(copyBtn)
    return
  }
  const themeBtn = target.closest<HTMLButtonElement>('[data-theme-switch]')
  if (themeBtn) {
    handleThemeSwitch(themeBtn)
  }
}

export function onFeedSubmit(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '[data-reply-form]'
  )
  if (form) {
    handleReplyFormSubmit(form, ev)
  }
}

export function onTabClick(ev: Event): void {
  const rt = activeSocial
  const tabBtn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !tabBtn?.dataset.tab) {
    return
  }
  rt.activeTab = tabBtn.dataset.tab as FeedTab
  for (const btn of rt.root.querySelectorAll<HTMLButtonElement>('.soc-tab')) {
    const isActive = btn === tabBtn
    btn.classList.toggle('is-active', isActive)
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
  }
  positionGlider(rt.tabsWrap, rt.glider)
  rt.applyFilters()
}

export function onMediaViewClick(ev: Event): void {
  const rt = activeSocial
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !btn?.dataset.mediaView) {
    return
  }
  rt.mediaView = btn.dataset.mediaView as 'stream' | 'grid'
  for (const el of rt.root.querySelectorAll<HTMLButtonElement>('[data-media-view]')) {
    const active = el === btn
    el.classList.toggle('is-active', active)
    el.setAttribute('aria-pressed', active ? 'true' : 'false')
  }
  rt.applyFilters()
}

export function onDensityToggleClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  const next = rt.state.density === 'compact' ? 'comfortable' : 'compact'
  rt.state.density = next
  saveState(rt.state)
  rt.root.dataset.density = next
  rt.root
    .querySelector('#soc-density-toggle')
    ?.setAttribute('aria-pressed', next === 'compact' ? 'true' : 'false')
  showToast(next === 'compact' ? 'Compact view' : 'Comfortable view')
}

export function onArrivalPillClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.state.arrivalsShown = true
  saveState(rt.state)
  if (rt.arrivalPill) {
    rt.arrivalPill.hidden = true
  }
  for (const el of rt.root.querySelectorAll<HTMLElement>(
    '.soc-post[data-arrival="true"]'
  )) {
    el.dataset.arrival = 'false'
    el.classList.add('is-entering')
    el.hidden = false
  }
  rt.applyFilters()
  rt.root.querySelector<HTMLElement>('.window-body')?.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

export function onOpenComposerClick(ev: Event): void {
  const rt = activeSocial
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.openComposer
  if (rt) {
    rt.openComposerModal(mode || undefined)
  }
}

export function onModalCloseClick(): void {
  activeSocial?.composeDialog?.close()
}

export function onComposeDialogClick(ev: Event): void {
  if (activeSocial && ev.target === ev.currentTarget) {
    activeSocial.composeDialog?.close()
  }
}

export function onAddThreadClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.modalDrafts.push('')
  rt.renderModalDrafts()
  const all = rt.threadDraftsEl?.querySelectorAll<HTMLTextAreaElement>('textarea')
  all?.[all.length - 1]?.focus()
}

export function onQuoteDraftRemoveClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.modalQuote = null
  if (rt.quoteDraft) {
    rt.quoteDraft.hidden = true
  }
  rt.renderModalDrafts()
}

export function onModalPhotoBtnClick(): void {
  const rt = activeSocial
  if (rt?.photoDrawer) {
    rt.photoDrawer.hidden = !rt.photoDrawer.hidden
  }
}

export function onModalPollBtnClick(): void {
  const rt = activeSocial
  if (!rt?.pollBuilder) {
    return
  }
  rt.modalPollOpen = !rt.modalPollOpen
  rt.pollBuilder.hidden = !rt.modalPollOpen
  rt.updateModalSubmit()
}

export function onPollRemoveClick(): void {
  const rt = activeSocial
  if (!rt?.pollBuilder) {
    return
  }
  rt.modalPollOpen = false
  rt.pollBuilder.hidden = true
  rt.updateModalSubmit()
}

export function onPollBuilderInput(): void {
  activeSocial?.updateModalSubmit()
}

export function onModalPresetClick(ev: Event): void {
  const rt = activeSocial
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !btn || !rt.photoDraft || !rt.pdImg) {
    return
  }
  rt.modalPhoto = {
    src: btn.dataset.modalPresetSrc ?? '',
    alt: btn.dataset.modalPresetAlt ?? '',
    caption: btn.dataset.modalPresetCaption ?? ''
  }
  rt.pdImg.src = rt.modalPhoto.src
  rt.pdImg.alt = rt.modalPhoto.alt
  if (rt.pdAlt) {
    rt.pdAlt.value = rt.modalPhoto.alt
  }
  rt.photoDraft.hidden = false
  if (rt.photoDrawer) {
    rt.photoDrawer.hidden = true
  }
  rt.updateModalSubmit()
}

export function onPhotoUrlAddClick(): void {
  const rt = activeSocial
  if (!rt?.photoUrlInput || !rt.photoDraft || !rt.pdImg) {
    return
  }
  const url = rt.photoUrlInput.value.trim()
  if (url.startsWith('https://') || url.startsWith('http://')) {
    rt.modalPhoto = { src: url, alt: '', caption: '' }
    rt.pdImg.src = url
    rt.pdImg.alt = ''
    if (rt.pdAlt) {
      rt.pdAlt.value = ''
    }
    rt.photoUrlInput.value = ''
    rt.photoDraft.hidden = false
    if (rt.photoDrawer) {
      rt.photoDrawer.hidden = true
    }
    rt.updateModalSubmit()
  }
}

export function onPhotoDraftRemoveClick(): void {
  const rt = activeSocial
  if (!rt?.photoDraft) {
    return
  }
  rt.modalPhoto = null
  rt.photoDraft.hidden = true
  rt.updateModalSubmit()
}

function handleThemeSwitch(btn: HTMLButtonElement): void {
  const id = btn.dataset.themeSwitch
  if (id && switchWorkspaceTheme(id)) {
    showToast(
      `Previewing ${btn.querySelector('.soc-swatch-name')?.textContent ?? id}`
    )
  }
}

export function onThemeSwitchClick(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleThemeSwitch(btn)
  }
}

function handleAltOpen(btn: HTMLButtonElement): void {
  const rt = activeSocial
  if (rt?.altPop && rt.altPopText) {
    rt.altPopText.textContent = btn.dataset.altText ?? ''
    rt.altPop.hidden = false
  }
}

export function onAltOpenClick(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleAltOpen(btn)
  }
}

export function onAltPopCloseClick(): void {
  if (activeSocial?.altPop) {
    activeSocial.altPop.hidden = true
  }
}

export function onOpenProfileClick(ev: Event): void {
  const rt = activeSocial
  const id = (ev.currentTarget as HTMLElement | null)?.dataset.openProfile
  if (rt && id) {
    rt.renderProfile(id)
  }
}

export function onAsideBackClick(): void {
  activeSocial?.showDiscover()
}

export function onProfShowPostsClick(): void {
  const rt = activeSocial
  if (!rt || !rt.openProfileId) {
    return
  }
  rt.activeAuthor = rt.openProfileId
  rt.activeTag = null
  rt.root.querySelector('#soc-prof-show-posts')?.classList.add('is-active')
  rt.root.querySelector('#soc-prof-clear')?.classList.remove('is-active')
  rt.applyFilters()
}

export function onProfClearClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.activeAuthor = null
  rt.root.querySelector('#soc-prof-show-posts')?.classList.remove('is-active')
  rt.root.querySelector('#soc-prof-clear')?.classList.add('is-active')
  rt.applyFilters()
}

function handleFilterTag(tag: string): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.activeTag = rt.activeTag === tag ? null : tag
  rt.activeAuthor = null
  rt.applyFilters()
}

export function onFilterTagClick(ev: Event): void {
  const tag = (ev.currentTarget as HTMLElement | null)?.dataset.filterTag
  if (tag) {
    handleFilterTag(tag)
  }
}

export function onFilterClearClick(): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.activeTag = null
  rt.activeAuthor = null
  rt.query = ''
  if (rt.searchInput) {
    rt.searchInput.value = ''
  }
  rt.applyFilters()
}

export function onEmptyResetClick(): void {
  activeSocial?.resetAllFilters()
}

export function onSearchInput(ev: Event): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  rt.query = (ev.currentTarget as HTMLInputElement).value
  rt.applyFilters()
}

export function onFollowClick(ev: Event): void {
  const rt = activeSocial
  const btn = ev.currentTarget as HTMLButtonElement | null
  const memberId = btn?.dataset.followBtn
  if (!rt || !btn || !memberId) {
    return
  }
  const nextFollowing = !btn.classList.contains('is-following')
  rt.state.follows[memberId] = nextFollowing
  saveState(rt.state)
  applyFollowState(rt.root, memberId, nextFollowing, rt.members)
  if (rt.openProfileId === memberId && rt.profFollowers) {
    const m = rt.members.get(memberId)
    if (m) {
      rt.profFollowers.textContent = String(
        m.followers + (nextFollowing ? 1 : 0)
      )
    }
  }
  rt.applyFilters()
  showToast(nextFollowing ? 'Following member' : 'Unfollowed member')
}

function handlePollOpt(opt: HTMLButtonElement): void {
  const rt = activeSocial
  const pollEl = opt.closest<HTMLElement>('[data-poll]')
  const pollId = pollEl?.dataset.poll
  if (!rt || !pollEl || !pollId || !opt.dataset.pollOpt) {
    return
  }
  const optionId = opt.dataset.pollOpt
  rt.state.pollVotes[pollId] = optionId
  saveState(rt.state)
  updatePollDisplay(pollEl, optionId)
  showToast('Vote recorded')
}

export function onPollOptClick(ev: Event): void {
  const opt = ev.currentTarget as HTMLButtonElement | null
  if (opt) {
    handlePollOpt(opt)
  }
}

function handleCopyCode(btn: HTMLButtonElement): void {
  const codeEl = btn.closest('.soc-code')?.querySelector<HTMLElement>('code')
  if (!codeEl) {
    return
  }
  copyText(codeEl.textContent ?? '')
  const label = btn.querySelector<HTMLElement>('[data-copy-label]')
  if (label) {
    label.textContent = 'Copied'
    window.setTimeout(() => {
      label.textContent = 'Copy'
    }, COPY_RESET_MS)
  }
  showToast('Snippet copied')
}

export function onCopyCodeClick(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleCopyCode(btn)
  }
}

function handleLightboxOpen(trigger: HTMLButtonElement): void {
  const rt = activeSocial
  if (!rt || !rt.lightbox) {
    return
  }
  const mediaWrap = trigger.closest<HTMLElement>('[data-post-media]')
  const btns = mediaWrap
    ? Array.from(
        mediaWrap.querySelectorAll<HTMLButtonElement>('[data-lightbox-open]')
      )
    : [trigger]
  rt.lightboxItems = btns.map((btn) => ({
    src: btn.dataset.src ?? '',
    alt: btn.dataset.alt ?? btn.querySelector('img')?.alt ?? '',
    caption: btn.dataset.caption ?? '',
    meta: btn.dataset.meta ?? '',
    author: btn.dataset.author ?? ''
  }))
  rt.lightboxIndex = Math.max(0, Number(trigger.dataset.photoIndex ?? '0'))
  rt.renderLightbox()
  rt.lightbox.showModal()
}

export function onLightboxOpenClick(ev: Event): void {
  const trigger = ev.currentTarget as HTMLButtonElement | null
  if (trigger) {
    handleLightboxOpen(trigger)
  }
}

export function onLightboxCloseClick(): void {
  activeSocial?.lightbox?.close()
}

export function onLightboxBackdropClick(ev: Event): void {
  if (activeSocial && ev.target === ev.currentTarget) {
    activeSocial.lightbox?.close()
  }
}

export function onLightboxPrevClick(): void {
  const rt = activeSocial
  if (rt && rt.lightboxItems.length > 1) {
    rt.lightboxIndex =
      (rt.lightboxIndex - 1 + rt.lightboxItems.length) % rt.lightboxItems.length
    rt.renderLightbox()
  }
}

export function onLightboxNextClick(): void {
  const rt = activeSocial
  if (rt && rt.lightboxItems.length > 1) {
    rt.lightboxIndex = (rt.lightboxIndex + 1) % rt.lightboxItems.length
    rt.renderLightbox()
  }
}

function handlePostAction(actionBtn: HTMLButtonElement, ev: Event): void {
  const rt = activeSocial
  const post = actionBtn.closest<HTMLElement>('.soc-post')
  const postId = post?.dataset.postId
  if (!rt || !post || !postId) {
    return
  }
  const action = actionBtn.dataset.action
  if (action === 'repost-menu') {
    ev.stopPropagation()
    const menu = actionBtn
      .closest('.soc-repost-wrap')
      ?.querySelector<HTMLElement>('[data-repost-popover]')
    if (menu) {
      const willOpen = menu.hidden
      closeOpenMenus(rt.root)
      menu.hidden = !willOpen
      actionBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false')
    }
  } else if (action === 'repost-toggle') {
    const next = post.dataset.reposted !== 'true'
    rt.state.reposts[postId] = next
    saveState(rt.state)
    applyToggleState(post, 'repost', next, true)
    closeOpenMenus(rt.root)
    showToast(next ? 'Reposted' : 'Repost removed')
  } else if (action === 'quote-open') {
    closeOpenMenus(rt.root)
    rt.openComposerModal(undefined, {
      authorId: actionBtn.dataset.quoteAuthor ?? '',
      time: actionBtn.dataset.quoteTime ?? '',
      text: actionBtn.dataset.quoteText ?? ''
    })
  } else if (action === 'like') {
    const next = post.dataset.liked !== 'true'
    rt.state.likes[postId] = next
    saveState(rt.state)
    applyToggleState(post, 'like', next, true)
  } else if (action === 'save') {
    const next = post.dataset.saved !== 'true'
    rt.state.saves[postId] = next
    saveState(rt.state)
    applyToggleState(post, 'save', next, false)
    if (rt.activeTab === 'saved') {
      rt.applyFilters()
    }
    showToast(next ? 'Saved to bookmarks' : 'Bookmark removed')
  } else if (action === 'reply-toggle') {
    const drawer = post.querySelector<HTMLElement>('[data-replies-drawer]')
    if (drawer) {
      drawer.hidden = !drawer.hidden
      actionBtn.setAttribute('aria-expanded', drawer.hidden ? 'false' : 'true')
      if (!drawer.hidden) {
        drawer.querySelector<HTMLInputElement>('.soc-reply-input')?.focus()
      }
    }
  } else if (action === 'share') {
    copyText(`${window.location.origin}/social#${postId}`)
    showToast('Post link copied')
  }
}

export function onPostActionClick(ev: Event): void {
  const actionBtn = ev.currentTarget as HTMLButtonElement | null
  if (actionBtn) {
    handlePostAction(actionBtn, ev)
  }
}

export function onInlineInput(): void {
  const rt = activeSocial
  if (rt) {
    rt.updateInlineUI()
    rt.renderAc()
  }
}

export function onInlineKeydown(ev: Event): void {
  const rt = activeSocial
  const event = ev as KeyboardEvent
  if (!rt) {
    return
  }
  if (rt.acState && rt.inlineAc && !rt.inlineAc.hidden) {
    const items = Array.from(
      rt.inlineAc.querySelectorAll<HTMLButtonElement>('.soc-ac-item')
    )
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      rt.acState.index = (rt.acState.index + 1) % items.length
      for (let i = 0; i < items.length; i += 1) {
        items[i].classList.toggle('is-active', i === rt.acState.index)
      }
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      rt.acState.index = (rt.acState.index - 1 + items.length) % items.length
      for (let i = 0; i < items.length; i += 1) {
        items[i].classList.toggle('is-active', i === rt.acState.index)
      }
      return
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault()
      const picked = rt.acState.options[rt.acState.index]
      if (picked) {
        rt.applyAcValue(picked.value)
      }
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      rt.hideAc()
      return
    }
  }
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    rt.inlineForm?.requestSubmit()
  }
}

export function onInlineFormSubmit(ev: Event): void {
  const rt = activeSocial
  ev.preventDefault()
  if (!rt?.inlineInput || !rt.feedEl) {
    return
  }
  const text = rt.inlineInput.value.trim()
  if (!text) {
    return
  }
  const newPost: StoredPost = {
    id: `p-user-${Date.now()}`,
    text,
    time: 'Just now'
  }
  rt.state.posts.unshift(newPost)
  saveState(rt.state)
  const node = buildUserPostNode(newPost, rt.members)
  rt.feedEl.prepend(node)
  rt.inlineInput.value = ''
  rt.hideAc()
  rt.updateInlineUI()
  rt.resetAllFilters()
  showToast('Note published')
}

export function onModalFormSubmit(ev: Event): void {
  const rt = activeSocial
  ev.preventDefault()
  if (!rt?.feedEl) {
    return
  }
  const cleanDrafts = rt.modalDrafts
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
  const primary = cleanDrafts[0] ?? ''
  const rest = cleanDrafts.slice(1)

  let poll: StoredPoll | undefined
  if (rt.modalPollOpen && rt.pollQInput?.value.trim()) {
    const optionLabels = Array.from(
      rt.root.querySelectorAll<HTMLInputElement>('[data-pb-opt]')
    )
      .map((i) => i.value.trim())
      .filter(Boolean)
    if (optionLabels.length >= 2) {
      poll = {
        question: rt.pollQInput.value.trim(),
        options: optionLabels.map((label, idx) => ({
          id: `opt-${idx}`,
          label,
          votes: 0
        }))
      }
    }
  }

  if (!primary && !rt.modalPhoto && !poll && !rt.modalQuote) {
    return
  }

  const photo: StoredPhoto | undefined = rt.modalPhoto
    ? {
        src: rt.modalPhoto.src,
        caption: rt.modalPhoto.caption,
        alt: rt.pdAlt?.value.trim() || rt.modalPhoto.alt
      }
    : undefined

  const newPost: StoredPost = {
    id: `p-user-${Date.now()}`,
    text: primary,
    threadTexts: rest.length > 0 ? rest : undefined,
    time: 'Just now',
    photo,
    poll,
    quote: rt.modalQuote ?? undefined
  }

  rt.state.posts.unshift(newPost)
  saveState(rt.state)
  const node = buildUserPostNode(newPost, rt.members)
  rt.feedEl.prepend(node)
  rt.composeDialog?.close()
  rt.resetAllFilters()
  showToast(rest.length > 0 ? 'Thread published' : 'Note published')
}

function handleReplyFormSubmit(target: HTMLFormElement, ev: Event): void {
  const rt = activeSocial
  if (!rt) {
    return
  }
  ev.preventDefault()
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
  rt.state.replies[postId] = [...(rt.state.replies[postId] ?? []), reply]
  saveState(rt.state)
  const node = buildReplyNode(reply, rt.members)
  list.append(node)
  input.value = ''
  if (countEl) {
    countEl.textContent = String(list.querySelectorAll('.soc-reply').length)
  }
  showToast('Reply posted')
}

export function onReplyFormSubmit(ev: Event): void {
  const target = ev.currentTarget as HTMLFormElement | null
  if (target) {
    handleReplyFormSubmit(target, ev)
  }
}

function initSocial(): void {
  const root = document.querySelector<HTMLElement>('#social-root')
  if (!root) {
    socialActiveController?.abort()
    socialActiveController = null
    activeSocial = null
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

    openWindowAside()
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

  const rt: SocialRuntime = {
    root,
    members,
    topics,
    state,
    get activeTab() {
      return activeTab
    },
    set activeTab(v) {
      activeTab = v
    },
    get activeTag() {
      return activeTag
    },
    set activeTag(v) {
      activeTag = v
    },
    get activeAuthor() {
      return activeAuthor
    },
    set activeAuthor(v) {
      activeAuthor = v
    },
    get mediaView() {
      return mediaView
    },
    set mediaView(v) {
      mediaView = v
    },
    get query() {
      return query
    },
    set query(v) {
      query = v
    },
    get openProfileId() {
      return openProfileId
    },
    set openProfileId(v) {
      openProfileId = v
    },
    get acState() {
      return acState
    },
    set acState(v) {
      acState = v
    },
    get modalDrafts() {
      return modalDrafts
    },
    set modalDrafts(v) {
      modalDrafts = v
    },
    get modalPhoto() {
      return modalPhoto
    },
    set modalPhoto(v) {
      modalPhoto = v
    },
    get modalQuote() {
      return modalQuote
    },
    set modalQuote(v) {
      modalQuote = v
    },
    get modalPollOpen() {
      return modalPollOpen
    },
    set modalPollOpen(v) {
      modalPollOpen = v
    },
    get lightboxItems() {
      return lightboxItems
    },
    set lightboxItems(v) {
      lightboxItems = v
    },
    get lightboxIndex() {
      return lightboxIndex
    },
    set lightboxIndex(v) {
      lightboxIndex = v
    },
    tabsWrap,
    glider,
    searchInput,
    filterBanner,
    filterText,
    emptyBox,
    emptyText,
    feedEl,
    mediaBar,
    mediaGrid,
    arrivalPill,
    inlineForm,
    inlineInput,
    inlineRing,
    inlineSubmit,
    inlineAc,
    asideTitle,
    asideBack,
    discoverPane,
    profilePane,
    profBanner,
    profAvatar,
    profName,
    profHandle,
    profBio,
    profMeta,
    profFollowing,
    profFollowers,
    profFollowBtn,
    composeDialog,
    modalTitle,
    modalSubmit,
    threadDraftsEl,
    quoteDraft,
    qdName,
    qdHandle,
    qdTime,
    qdText,
    photoDraft,
    pdImg,
    pdAlt,
    photoDrawer,
    photoUrlInput,
    pollBuilder,
    pollQInput,
    altPop,
    altPopText,
    lightbox,
    lbImg,
    lbAuthor,
    lbMeta,
    lbCounter,
    lbCaption,
    lbAlt,
    lbPrev,
    lbNext,
    applyFilters,
    updateInlineUI,
    hideAc,
    renderAc,
    applyAcValue,
    renderProfile,
    showDiscover,
    updateModalSubmit,
    renderModalDrafts,
    openComposerModal,
    renderLightbox,
    resetAllFilters
  }
  activeSocial = rt

  document.addEventListener(
    'click',
    (event) => {
      if (!root.isConnected) {
        return
      }
      if (
        event.target instanceof Element &&
        !event.target.closest('.soc-repost-wrap')
      ) {
        closeOpenMenus(root)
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
