import * as overlaysCss from './Overlays/style.css'
import * as composerCss from './Composer/style.css'
import * as asideCss from './Aside/style.css'
import * as postCss from './Post/style.css'
import * as css from './style.css'
const STORAGE_KEY = 'social_state_v2'
const MAX_POST_LENGTH = 280
const RING_CIRCUMFERENCE = 2 * Math.PI * 8.5
const COPY_RESET_MS = 1500
const ARRIVAL_DELAY_MS = 4200
const CURRENT_USER_ID = 'nina'
const TOKEN_SPLIT_RE = /([#@][a-zA-Z0-9_-]+)/g
const TAG_EXTRACT_RE = /#([a-zA-Z0-9_-]+)/g
const AC_TRIGGER_RE = /(?:^|\s)([#@])([a-zA-Z0-9_-]*)$/

export type FeedTab = 'for-you' | 'following' | 'media' | 'saved'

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

export interface StoredPhoto {
  src: string
  alt: string
  caption: string
}

export interface StoredPoll {
  question: string
  options: { id: string; label: string; votes: number }[]
}

interface StoredQuote {
  authorId: string
  time: string
  text: string
}

export interface StoredPost {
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

function memberProfileHref(handleOrId: string): string {
  const clean = handleOrId.replace(/^@/, '').toLowerCase()
  return `/social/profile/${encodeURIComponent(clean)}`
}

function postDetailHref(id: string): string {
  return `/social/post/${encodeURIComponent(id)}`
}

function appendRichText(
  container: HTMLElement,
  text: string,
  members: Map<string, MemberInfo>
): void {
  const parts = text.split(TOKEN_SPLIT_RE)
  for (const part of parts) {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1).toLowerCase()
      const link = createEl('a', css.inlineToken, part)
      link.href = `/social?topic=${encodeURIComponent(tag)}`
      link.dataset.filterTag = tag
      container.append(link)
      continue
    }
    if (part.startsWith('@') && part.length > 1) {
      const lower = part.toLowerCase()
      const hit = Array.from(members.values()).find(
        (m) => m.handle.toLowerCase() === lower
      )
      if (hit) {
        const link = createEl('a', css.inlineToken, part)
        link.href = memberProfileHref(hit.handle)
        link.dataset.kind = 'mention'
        link.dataset.openProfile = hit.id
        container.append(link)
        continue
      }
    }
    container.append(document.createTextNode(part))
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
    btn.dataset[dataKey] = nextActive ? 'true' : 'false'
    if (kind !== 'repost') {
      btn.setAttribute('aria-pressed', nextActive ? 'true' : 'false')
    }
    if (kind === 'like' && nextActive) {
      delete btn.dataset.pop
      void btn.offsetWidth
      btn.dataset.pop = 'true'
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
    opt.dataset.selected = isSelected ? 'true' : 'false'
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
    btn.dataset.following = following ? 'true' : 'false'
    btn.setAttribute('aria-pressed', following ? 'true' : 'false')
    btn.textContent = following ? 'Following' : 'Follow'
  }
  const posts = root.querySelectorAll<HTMLElement>(
    `[data-soc-post][data-author-id="${memberId}"]`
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
  const row = createEl('div', css.reply)
  row.dataset.replyId = reply.id

  const spine = createEl('div', css.replySpine)
  const userHref = memberProfileHref(user?.handle ?? CURRENT_USER_ID)
  const avLink = createEl('a', postCss.authorAv)
  avLink.href = userHref
  avLink.dataset.openProfile = CURRENT_USER_ID
  const avWrap = createEl('span', css.avWrap)
  const img = createEl('img', css.avatar)
  img.dataset.size = 'sm'
  img.dataset.illus = user?.illustrated ? 'true' : 'false'
  img.src = user?.avatar ?? ''
  img.alt = user?.name ?? 'You'
  avWrap.append(img)
  avLink.append(avWrap)
  spine.append(avLink, createEl('span', css.spineLine))

  const body = createEl('div', postCss.replyBody)
  const head = createEl('div', postCss.replyHead)
  const nameLink = createEl(
    'a',
    postCss.authorName,
    user?.name ?? 'You'
  )
  nameLink.href = userHref
  nameLink.dataset.openProfile = CURRENT_USER_ID
  head.append(
    nameLink,
    createEl('span', css.handle, user?.handle ?? '@you'),
    createEl('span', css.dot, '·'),
    createEl('span', css.time, reply.time)
  )

  const text = createEl('p', postCss.replyText)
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
  const actions = createEl('footer', postCss.actions)

  const replyBtn = createEl('button', css.act)
  replyBtn.type = 'button'
  replyBtn.dataset.action = 'reply-toggle'
  replyBtn.setAttribute('aria-expanded', 'false')
  const replyCount = createEl('span', undefined, '0')
  replyCount.dataset.count = 'reply'
  replyBtn.append(createIconUse('ph-chat-circle', 16), replyCount)

  const repostWrap = createEl('div', postCss.repostWrap)
  const repostBtn = createEl('button', css.act)
  repostBtn.type = 'button'
  repostBtn.dataset.action = 'repost-menu'
  repostBtn.setAttribute('aria-expanded', 'false')
  repostBtn.setAttribute('aria-haspopup', 'menu')
  const repostCount = createEl('span', undefined, '0')
  repostCount.dataset.count = 'repost'
  repostBtn.append(createIconUse('ph-repeat', 16), repostCount)

  const menu = createEl('div', postCss.menu)
  menu.setAttribute('role', 'menu')
  menu.dataset.repostPopover = ''
  menu.hidden = true

  const rpToggle = createEl('button', postCss.menuItem)
  rpToggle.type = 'button'
  rpToggle.dataset.action = 'repost-toggle'
  const rpLabel = createEl('span', undefined, 'Repost')
  rpLabel.dataset.repostLabel = ''
  rpToggle.append(createIconUse('ph-repeat', 14), rpLabel)

  const qtBtn = createEl('button', postCss.menuItem)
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

  const likeBtn = createEl('button', css.act)
  likeBtn.type = 'button'
  likeBtn.dataset.action = 'like'
  likeBtn.setAttribute('aria-pressed', 'false')
  const likeCount = createEl('span', undefined, '0')
  likeCount.dataset.count = 'like'
  likeBtn.append(createIconUse('ph-heart', 16), likeCount)

  const saveBtn = createEl('button', css.act)
  saveBtn.type = 'button'
  saveBtn.dataset.action = 'save'
  saveBtn.setAttribute('aria-pressed', 'false')
  saveBtn.append(createIconUse('ph-bookmark-simple', 16))

  const shareBtn = createEl('button', css.act)
  shareBtn.dataset.variant = 'share'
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

  const article = createEl('article', css.post)
  article.dataset.socPost = ''
  article.dataset.entering = 'true'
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

  const authorHref = memberProfileHref(fallbackAuthor.handle)
  const postHref = postDetailHref(post.id)
  const row = createEl('div', postCss.postRow)
  const spine = createEl('div', css.spine)
  const avLink = createEl('a', postCss.authorAv)
  avLink.href = authorHref
  avLink.dataset.openProfile = CURRENT_USER_ID
  const avWrap = createEl('span', css.avWrap)
  const avImg = createEl('img', css.avatar)
  avImg.dataset.size = 'md'
  avImg.dataset.illus = fallbackAuthor.illustrated ? 'true' : 'false'
  avImg.src = fallbackAuthor.avatar
  avImg.alt = fallbackAuthor.name
  avWrap.append(avImg, createEl('span', css.onlineDot))
  avLink.append(avWrap)
  spine.append(avLink)
  if (hasThread) {
    spine.append(createEl('span', css.spineLine))
  }

  const main = createEl('div', postCss.postMain)
  const head = createEl('header', postCss.postHead)
  const nameLink = createEl(
    'a',
    postCss.authorName,
    fallbackAuthor.name
  )
  nameLink.href = authorHref
  nameLink.dataset.openProfile = CURRENT_USER_ID
  const timeLink = createEl('a', postCss.time, post.time)
  timeLink.href = postHref
  head.append(
    nameLink,
    createEl('span', css.handle, fallbackAuthor.handle),
    createEl('span', css.dot, '·'),
    timeLink
  )

  const bodyText = createEl('p', postCss.postText)
  appendRichText(bodyText, post.text, members)
  main.append(head, bodyText)

  if (post.photo) {
    const media = createEl('div', postCss.media)
    media.dataset.layout = 'single'
    media.dataset.postMedia = post.id
    const frame = createEl('div', postCss.photoFrame)
    const btn = createEl('button', css.photoBtn)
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
      const altBtn = createEl('button', postCss.altBadge, 'ALT')
      altBtn.type = 'button'
      altBtn.dataset.altOpen = ''
      altBtn.dataset.altText = post.photo.alt
      frame.append(altBtn)
    }
    media.append(frame)
    main.append(media)
  }

  if (post.poll) {
    const poll = createEl('div', css.poll)
    poll.dataset.poll = post.id
    poll.dataset.hasVote = 'false'
    const pHead = createEl('div', postCss.pollHead)
    pHead.append(createEl('span', postCss.pollQ, post.poll.question))
    const pMeta = createEl('span', postCss.pollMeta)
    const totalSpan = createEl('span', undefined, '0')
    totalSpan.dataset.pollTotal = ''
    pMeta.append(totalSpan, document.createTextNode(' votes · 24h left'))
    pHead.append(pMeta)

    const opts = createEl('div', postCss.pollOptions)
    for (const option of post.poll.options) {
      const optBtn = createEl('button', css.pollOpt)
      optBtn.type = 'button'
      optBtn.dataset.pollOpt = option.id
      optBtn.dataset.baseVotes = String(option.votes)
      optBtn.append(
        createEl('span', css.pollFill),
        createEl('span', postCss.pollLabel, option.label)
      )
      const pct = createEl('span', css.pollPct, '0%')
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
      const bq = createEl('blockquote', postCss.quote)
      const qHead = createEl('div', postCss.quoteHead)
      const qLink = createEl('a', postCss.quoteAuthor)
      qLink.href = memberProfileHref(qAuthor.handle)
      qLink.dataset.openProfile = qAuthor.id
      const qAvWrap = createEl('span', css.avWrap)
      const qAv = createEl('img', css.avatar)
      qAv.dataset.size = 'xs'
      qAv.dataset.illus = qAuthor.illustrated ? 'true' : 'false'
      qAv.src = qAuthor.avatar
      qAv.alt = qAuthor.name
      qAvWrap.append(qAv)
      qLink.append(
        qAvWrap,
        createEl('strong', postCss.quoteName, qAuthor.name),
        createEl('span', postCss.quoteHandle, qAuthor.handle)
      )
      qHead.append(
        qLink,
        createEl('span', css.dot, '·'),
        createEl('span', postCss.quoteTime, post.quote.time)
      )
      const qText = createEl('p', postCss.quoteText)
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
    const partsWrap = createEl('div', postCss.threadParts)
    for (let i = 0; i < threadTexts.length; i += 1) {
      const isLast = i === threadTexts.length - 1
      const pRow = createEl('div', postCss.postRow)
      pRow.dataset.part = 'thread'
      const pSpine = createEl('div', css.spine)
      const pAvWrap = createEl('span', css.avWrap)
      const pAv = createEl('img', css.avatar)
      pAv.dataset.size = 'sm'
      pAv.dataset.illus = fallbackAuthor.illustrated ? 'true' : 'false'
      pAv.src = fallbackAuthor.avatar
      pAv.alt = fallbackAuthor.name
      pAvWrap.append(pAv)
      pSpine.append(pAvWrap)
      if (!isLast) {
        pSpine.append(createEl('span', css.spineLine))
      }
      const pMain = createEl('div', postCss.postMain)
      const pHead = createEl('header', postCss.postHead)
      const pNameLink = createEl('a', postCss.authorName, fallbackAuthor.name)
      pNameLink.href = authorHref
      pNameLink.dataset.openProfile = CURRENT_USER_ID
      const pTimeLink = createEl('a', postCss.time, post.time)
      pTimeLink.href = postHref
      pHead.append(
        pNameLink,
        createEl(
          'span',
          postCss.threadIndex,
          `${i + 2}/${threadTexts.length + 1}`
        ),
        createEl('span', css.dot, '·'),
        pTimeLink
      )
      const pText = createEl('p', postCss.postText)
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

  const repliesSection = createEl('section', postCss.replies)
  repliesSection.dataset.repliesDrawer = ''
  repliesSection.hidden = true
  const replyList = createEl('div', postCss.replyList)
  replyList.dataset.replyList = ''
  const replyForm = createEl('form', postCss.replyForm)
  replyForm.dataset.replyForm = ''
  const rAvWrap = createEl('span', css.avWrap)
  const rAv = createEl('img', css.avatar)
  rAv.dataset.size = 'sm'
  rAv.dataset.illus = fallbackAuthor.illustrated ? 'true' : 'false'
  rAv.src = fallbackAuthor.avatar
  rAv.alt = fallbackAuthor.name
  rAvWrap.append(rAv)
  const rInput = createEl('input', postCss.replyInput)
  rInput.type = 'text'
  rInput.maxLength = 240
  rInput.placeholder = `Reply to ${fallbackAuthor.handle}…`
  const rSubmit = createEl('button', css.replySubmit, 'Reply')
  rSubmit.type = 'submit'
  replyForm.append(rAvWrap, rInput, rSubmit)
  repliesSection.append(replyList, replyForm)
  article.append(repliesSection)

  return article
}

function hydrateState(
  root: HTMLElement,
  state: SocialState,
  members: Map<string, MemberInfo>,
  routeKind: string
): void {
  if (root.dataset.density !== state.density) {
    root.dataset.density = state.density
  }
  const densityBtn =
    root.querySelector<HTMLButtonElement>('#soc-density-toggle')
  const densityPressed = state.density === 'compact' ? 'true' : 'false'
  if (densityBtn && densityBtn.getAttribute('aria-pressed') !== densityPressed) {
    densityBtn.setAttribute('aria-pressed', densityPressed)
  }

  if (routeKind === 'feed' && state.arrivalsShown) {
    for (const el of root.querySelectorAll<HTMLElement>(
      '[data-soc-post][data-arrival="true"]'
    )) {
      el.dataset.arrival = 'false'
      el.hidden = false
    }
  }

  const feed = root.querySelector<HTMLElement>('#soc-feed')
  if (routeKind === 'feed' && feed) {
    for (let i = state.posts.length - 1; i >= 0; i -= 1) {
      const post = state.posts[i]
      if (post && !feed.querySelector(`[data-post-id="${post.id}"]`)) {
        feed.prepend(buildUserPostNode(post, members))
      }
    }
  }

  for (const [id, liked] of Object.entries(state.likes)) {
    const post = root.querySelector<HTMLElement>(
      `[data-soc-post][data-post-id="${id}"]`
    )
    if (post) {
      applyToggleState(post, 'like', liked, true)
    }
  }

  for (const [id, reposted] of Object.entries(state.reposts)) {
    const post = root.querySelector<HTMLElement>(
      `[data-soc-post][data-post-id="${id}"]`
    )
    if (post) {
      applyToggleState(post, 'repost', reposted, true)
    }
  }

  for (const [id, saved] of Object.entries(state.saves)) {
    const post = root.querySelector<HTMLElement>(
      `[data-soc-post][data-post-id="${id}"]`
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
      `[data-soc-post][data-post-id="${postId}"]`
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
        list.querySelectorAll('[data-reply-id]').length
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
  document.dispatchEvent(
    new CustomEvent('shell:set-theme', { detail: { preset: themeId } })
  )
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
  asideBack: HTMLElement | null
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

type SocialRoot = HTMLElement & { __socialRt?: SocialRuntime }

function getSocialRt(): SocialRuntime | null {
  return (
    (document.getElementById('social-root') as SocialRoot | null)
      ?.__socialRt ?? null
  )
}

export function handleFeed(ev: Event): void {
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
  if (profileBtn?.dataset.openProfile && !(profileBtn instanceof HTMLAnchorElement)) {
    getSocialRt()?.renderProfile(profileBtn.dataset.openProfile)
    return
  }
  const tagBtn = target.closest<HTMLElement>('[data-filter-tag]')
  if (tagBtn?.dataset.filterTag && !(tagBtn instanceof HTMLAnchorElement)) {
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

export function submitFeedForm(ev: Event): void {
  const form = (ev.target as Element | null)?.closest<HTMLFormElement>(
    '[data-reply-form]'
  )
  if (form) {
    handleReplyFormSubmit(form, ev)
  }
}

export function selectMediaView(ev: Event): void {
  const rt = getSocialRt()
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (!rt || !btn?.dataset.mediaView) {
    return
  }
  rt.mediaView = btn.dataset.mediaView as 'stream' | 'grid'
  for (const el of rt.root.querySelectorAll<HTMLButtonElement>('[data-media-view]')) {
    const active = el === btn
    el.dataset.active = active ? 'true' : 'false'
    el.setAttribute('aria-pressed', active ? 'true' : 'false')
  }
  rt.applyFilters()
}

export function showNewArrivals(): void {
  const rt = getSocialRt()
  if (!rt) {
    return
  }
  rt.state.arrivalsShown = true
  saveState(rt.state)
  if (rt.arrivalPill) {
    rt.arrivalPill.hidden = true
  }
  for (const el of rt.root.querySelectorAll<HTMLElement>(
    '[data-soc-post][data-arrival="true"]'
  )) {
    el.dataset.arrival = 'false'
    el.dataset.entering = 'true'
    el.hidden = false
  }
  rt.applyFilters()
  rt.root.querySelector<HTMLElement>('.window-body')?.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

export function openComposer(ev: Event): void {
  const rt = getSocialRt()
  const mode = (ev.currentTarget as HTMLElement | null)?.dataset.openComposer
  if (rt) {
    rt.openComposerModal(mode || undefined)
  }
}

function handleThemeSwitch(btn: HTMLButtonElement): void {
  const id = btn.dataset.themeSwitch
  if (id && switchWorkspaceTheme(id)) {
    showToast(
      `Previewing ${btn.querySelector(`.${postCss.swatchName}`)?.textContent ?? id}`
    )
  }
}

export function switchTheme(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleThemeSwitch(btn)
  }
}

function handleAltOpen(btn: HTMLButtonElement): void {
  const rt = getSocialRt()
  if (rt?.altPop && rt.altPopText) {
    rt.altPopText.textContent = btn.dataset.altText ?? ''
    rt.altPop.hidden = false
  }
}

export function openAltPopover(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleAltOpen(btn)
  }
}

export function openProfile(ev: Event): void {
  const rt = getSocialRt()
  const id = (ev.currentTarget as HTMLElement | null)?.dataset.openProfile
  if (rt && id) {
    rt.renderProfile(id)
  }
}

export function handleFilterTag(tag: string): void {
  const rt = getSocialRt()
  if (!rt) {
    return
  }
  rt.activeTag = rt.activeTag === tag ? null : tag
  rt.activeAuthor = null
  rt.applyFilters()
}

export function clearActiveFilter(): void {
  const rt = getSocialRt()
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

export function resetFeedFilters(): void {
  getSocialRt()?.resetAllFilters()
}

function handlePollOpt(opt: HTMLButtonElement): void {
  const rt = getSocialRt()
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

export function votePoll(ev: Event): void {
  const opt = ev.currentTarget as HTMLButtonElement | null
  if (opt) {
    handlePollOpt(opt)
  }
}

function handleCopyCode(btn: HTMLButtonElement): void {
  const codeEl = btn.closest(`.${postCss.code}`)?.querySelector<HTMLElement>('code')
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

export function copyCode(ev: Event): void {
  const btn = ev.currentTarget as HTMLButtonElement | null
  if (btn) {
    handleCopyCode(btn)
  }
}

function handleLightboxOpen(trigger: HTMLButtonElement): void {
  const rt = getSocialRt()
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

export function openLightbox(ev: Event): void {
  const trigger = ev.currentTarget as HTMLButtonElement | null
  if (trigger) {
    handleLightboxOpen(trigger)
  }
}

function handlePostAction(actionBtn: HTMLButtonElement, ev: Event): void {
  const rt = getSocialRt()
  const post = actionBtn.closest<HTMLElement>('[data-soc-post]')
  const postId = post?.dataset.postId
  if (!rt || !post || !postId) {
    return
  }
  const action = actionBtn.dataset.action
  if (action === 'repost-menu') {
    ev.stopPropagation()
    const menu = actionBtn
      .closest(`.${postCss.repostWrap}`)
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
        drawer.querySelector<HTMLInputElement>(`.${postCss.replyInput}`)?.focus()
      }
    }
  } else if (action === 'share') {
    copyText(`${window.location.origin}${postDetailHref(postId)}`)
    showToast('Post link copied')
  }
}

export function runPostAction(ev: Event): void {
  const actionBtn = ev.currentTarget as HTMLButtonElement | null
  if (actionBtn) {
    handlePostAction(actionBtn, ev)
  }
}

function handleReplyFormSubmit(target: HTMLFormElement, ev: Event): void {
  const rt = getSocialRt()
  if (!rt) {
    return
  }
  ev.preventDefault()
  const post = target.closest<HTMLElement>('[data-soc-post]')
  const input = target.querySelector<HTMLInputElement>(`.${postCss.replyInput}`)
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
    countEl.textContent = String(list.querySelectorAll('[data-reply-id]').length)
  }
  showToast('Reply posted')
}

export function submitReply(ev: Event): void {
  const target = ev.currentTarget as HTMLFormElement | null
  if (target) {
    handleReplyFormSubmit(target, ev)
  }
}

export function setupSocial(event: Event): () => void {
  const root = event.target as SocialRoot
  const controller = new AbortController()
  const { signal } = controller

  const routeKind = root.dataset.routeKind ?? 'feed'
  const members = parseMembers(root)
  const topics = parseTopics(root)
  const state = loadState()
  hydrateState(root, state, members, routeKind)

  const initialTab = root.dataset.tab as FeedTab | undefined
  let activeTab: FeedTab =
    initialTab === 'following' ||
    initialTab === 'media' ||
    initialTab === 'saved'
      ? initialTab
      : 'for-you'
  let activeTag: string | null = root.dataset.topic || null
  let activeAuthor: string | null = null
  let mediaView: 'stream' | 'grid' = 'stream'
  let query = root.dataset.q ?? ''
  let openProfileId: string | null = root.dataset.profileId || null
  let acState: { options: AcOption[]; triggerStart: number; index: number } | null = null

  let modalDrafts: string[] = ['']
  let modalPhoto: StoredPhoto | null = null
  let modalQuote: StoredQuote | null = null
  let modalPollOpen = false
  let lightboxItems: LightboxItem[] = []
  let lightboxIndex = 0

  const tabsWrap = root.querySelector<HTMLElement>('[data-soc-tabs]')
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
  const asideBack = root.querySelector<HTMLElement>('#soc-aside-back')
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

  const setHidden = (el: HTMLElement | null, value: boolean): void => {
    if (el && el.hidden !== value) {
      el.hidden = value
    }
  }

  const applyFilters = (): void => {
    const isMediaGrid = activeTab === 'media' && mediaView === 'grid'
    setHidden(mediaBar, activeTab !== 'media')
    setHidden(mediaGrid, !isMediaGrid)
    setHidden(feedEl, isMediaGrid)

    const posts = Array.from(root.querySelectorAll<HTMLElement>('[data-soc-post]'))
    const normalizedQuery = query.trim().toLowerCase()
    let visibleCount = 0

    for (const post of posts) {
      if (post.dataset.arrival === 'true') {
        setHidden(post, true)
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
      setHidden(post, !show)
      if (show) {
        visibleCount += 1
      }
    }

    for (const row of root.querySelectorAll<HTMLElement>('[data-soc-topic]')) {
      const selected =
        activeTag && row.dataset.filterTag === activeTag ? 'true' : 'false'
      if (row.dataset.selected !== selected) {
        row.dataset.selected = selected
      }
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
        setHidden(filterBanner, false)
        const nextFilterText = `${parts.join(' · ')} · ${visibleCount} ${visibleCount === 1 ? 'note' : 'notes'}`
        if (filterText.textContent !== nextFilterText) {
          filterText.textContent = nextFilterText
        }
      } else {
        setHidden(filterBanner, true)
      }
    }

    if (emptyBox && emptyText) {
      setHidden(emptyBox, isMediaGrid || visibleCount > 0)
      const nextEmptyText =
        activeTab === 'saved'
          ? 'No bookmarked notes yet.'
          : 'No notes match this view yet.'
      if (emptyText.textContent !== nextEmptyText) {
        emptyText.textContent = nextEmptyText
      }
    }
  }

  const updateInlineUI = (): void => {
    if (!inlineInput) {
      return
    }
    if (inlineInput.value.length > 0) {
      inlineInput.style.height = 'auto'
      inlineInput.style.height = `${Math.min(220, Math.max(36, inlineInput.scrollHeight))}px`
    } else if (inlineInput.style.height) {
      inlineInput.style.height = ''
    }
    const length = inlineInput.value.length
    if (inlineRing) {
      const ratio = Math.min(1, length / MAX_POST_LENGTH)
      const nextOffset = String(RING_CIRCUMFERENCE * (1 - ratio))
      if (inlineRing.getAttribute('stroke-dashoffset') !== nextOffset) {
        inlineRing.style.strokeDashoffset = nextOffset
        inlineRing.setAttribute('stroke-dashoffset', nextOffset)
      }
      const nextStroke =
        MAX_POST_LENGTH - length <= 20 ? 'var(--del)' : 'var(--accent)'
      if (inlineRing.getAttribute('stroke') !== nextStroke) {
        inlineRing.setAttribute('stroke', nextStroke)
      }
    }
    if (inlineSubmit) {
      const nextDisabled = inlineInput.value.trim().length === 0
      if (inlineSubmit.disabled !== nextDisabled) {
        inlineSubmit.disabled = nextDisabled
      }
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
      const btn = createEl('button', css.acItem)
      btn.type = 'button'
      btn.setAttribute('role', 'option')
      btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false')
      btn.dataset.acValue = opt.value
      btn.append(
        createEl('span', undefined, opt.label),
        createEl('span', composerCss.acSub, opt.sub)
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
    profFollowBtn.dataset.following = member.following ? 'true' : 'false'
    profFollowBtn.setAttribute(
      'aria-pressed',
      member.following ? 'true' : 'false'
    )
    profFollowBtn.textContent = member.following ? 'Following' : 'Follow'

    document.dispatchEvent(
      new CustomEvent('window:toggle-aside', { detail: { open: true } })
    )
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
      const seg = createEl('div', css.draftSeg)
      const spine = createEl('div', css.spine)
      const avWrap = createEl('span', css.avWrap)
      const av = createEl('img', css.avatar)
      av.dataset.size = i === 0 ? 'md' : 'sm'
      av.dataset.illus = me?.illustrated ? 'true' : 'false'
      av.src = me?.avatar ?? ''
      av.alt = me?.name ?? 'You'
      avWrap.append(av)
      spine.append(avWrap, createEl('span', css.spineLine))

      const main = createEl('div', overlaysCss.draftMain)
      const head = createEl('div', overlaysCss.draftHead)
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
        const rm = createEl('button', overlaysCss.draftRemove, 'Remove')
        rm.type = 'button'
        rm.dataset.removeDraft = String(i)
        head.append(rm)
      }

      const ta = createEl('textarea', overlaysCss.draftTextarea)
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
    for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-tab]')) {
      const isHome = btn.dataset.tab === 'for-you'
      btn.setAttribute('aria-selected', isHome ? 'true' : 'false')
    }
    applyFilters()
  }

  if (routeKind === 'feed' && !state.arrivalsShown && arrivalPill) {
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

  if (routeKind === 'feed' || routeKind === 'saved') {
    applyFilters()
  }
  if (inlineInput && inlineInput.value.length > 0) {
    updateInlineUI()
  }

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
  root.__socialRt = rt

  document.addEventListener(
    'click',
    (event) => {
      if (!root.isConnected) {
        return
      }
      if (
        event.target instanceof Element &&
        !event.target.closest(`.${postCss.repostWrap}`)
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

  document.addEventListener(
    'social:close-profile',
    () => showDiscover(),
    { signal }
  )
  document.addEventListener(
    'social:filter-profile-posts',
    () => {
      if (!openProfileId) return
      activeAuthor = openProfileId
      activeTag = null
      root
        .querySelector('#soc-prof-show-posts')
        ?.setAttribute('aria-pressed', 'true')
      root
        .querySelector('#soc-prof-clear')
        ?.setAttribute('aria-pressed', 'false')
      applyFilters()
    },
    { signal }
  )
  document.addEventListener(
    'social:clear-profile-filter',
    () => {
      activeAuthor = null
      root
        .querySelector('#soc-prof-show-posts')
        ?.setAttribute('aria-pressed', 'false')
      root
        .querySelector('#soc-prof-clear')
        ?.setAttribute('aria-pressed', 'true')
      applyFilters()
    },
    { signal }
  )
  document.addEventListener(
    'social:filter-tag',
    (ev) => {
      const tag = (ev as CustomEvent<{ tag?: string }>).detail?.tag
      if (tag) handleFilterTag(tag)
    },
    { signal }
  )
  document.addEventListener(
    'social:search-feed',
    (ev) => {
      const next = (ev as CustomEvent<{ query?: string }>).detail?.query
      if (typeof next !== 'string') return
      query = next
      applyFilters()
    },
    { signal }
  )
  document.addEventListener(
    'social:toggle-follow',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ btn?: HTMLButtonElement; memberId?: string }>
      ).detail
      if (!detail?.btn || !detail.memberId) return
      const nextFollowing = detail.btn.dataset.following !== 'true'
      state.follows[detail.memberId] = nextFollowing
      saveState(state)
      applyFollowState(root, detail.memberId, nextFollowing, members)
      if (openProfileId === detail.memberId && profFollowers) {
        const m = members.get(detail.memberId)
        if (m) {
          profFollowers.textContent = String(
            m.followers + (nextFollowing ? 1 : 0)
          )
        }
      }
      applyFilters()
      showToast(nextFollowing ? 'Following member' : 'Unfollowed member')
    },
    { signal }
  )
  document.addEventListener(
    'social:open-profile',
    (ev) => {
      const orig = (ev as CustomEvent<Event>).detail
      if (orig) openProfile(orig)
    },
    { signal }
  )
  document.addEventListener(
    'social:open-composer',
    (ev) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode
      openComposerModal(mode || undefined)
    },
    { signal }
  )
  document.addEventListener(
    'social:apply-ac-value',
    (ev) => {
      const value = (ev as CustomEvent<{ value?: string }>).detail?.value
      if (value) applyAcValue(value)
    },
    { signal }
  )
  document.addEventListener(
    'social:update-inline-composer',
    () => {
      updateInlineUI()
      renderAc()
    },
    { signal }
  )
  document.addEventListener(
    'social:inline-keydown',
    (ev) => {
      const event = (ev as CustomEvent<KeyboardEvent>).detail
      if (!event) return
      if (acState && inlineAc && !inlineAc.hidden) {
        const items = Array.from(
          inlineAc.querySelectorAll<HTMLButtonElement>('[data-ac-value]')
        )
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          acState.index = (acState.index + 1) % items.length
          for (let i = 0; i < items.length; i += 1) {
            items[i].setAttribute(
              'aria-selected',
              i === acState.index ? 'true' : 'false'
            )
          }
          return
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          acState.index = (acState.index - 1 + items.length) % items.length
          for (let i = 0; i < items.length; i += 1) {
            items[i].setAttribute(
              'aria-selected',
              i === acState.index ? 'true' : 'false'
            )
          }
          return
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault()
          const picked = acState.options[acState.index]
          if (picked) applyAcValue(picked.value)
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
  document.addEventListener(
    'social:submit-inline-post',
    () => {
      if (!inlineInput || !feedEl) return
      const text = inlineInput.value.trim()
      if (!text) return
      const newPost: StoredPost = {
        id: `p-user-${Date.now()}`,
        text,
        time: 'Just now'
      }
      state.posts.unshift(newPost)
      saveState(state)
      const node = buildUserPostNode(newPost, members)
      feedEl.prepend(node)
      inlineInput.value = ''
      hideAc()
      updateInlineUI()
      resetAllFilters()
      showToast('Note published')
    },
    { signal }
  )
  document.addEventListener(
    'social:remove-draft',
    (ev) => {
      const idx = (ev as CustomEvent<{ index?: number }>).detail?.index
      if (typeof idx !== 'number') return
      modalDrafts.splice(idx, 1)
      renderModalDrafts()
    },
    { signal }
  )
  document.addEventListener(
    'social:update-draft',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ index?: number; value?: string }>
      ).detail
      if (
        typeof detail?.index !== 'number' ||
        typeof detail.value !== 'string'
      ) {
        return
      }
      modalDrafts[detail.index] = detail.value
      updateModalSubmit()
    },
    { signal }
  )
  document.addEventListener(
    'social:close-compose-modal',
    () => composeDialog?.close(),
    { signal }
  )
  document.addEventListener(
    'social:add-thread-note',
    () => {
      modalDrafts.push('')
      renderModalDrafts()
      const all = threadDraftsEl?.querySelectorAll<HTMLTextAreaElement>(
        'textarea'
      )
      all?.[all.length - 1]?.focus()
    },
    { signal }
  )
  document.addEventListener(
    'social:remove-quote-draft',
    () => {
      modalQuote = null
      if (quoteDraft) quoteDraft.hidden = true
      renderModalDrafts()
    },
    { signal }
  )
  document.addEventListener(
    'social:toggle-photo-panel',
    () => {
      if (photoDrawer) photoDrawer.hidden = !photoDrawer.hidden
    },
    { signal }
  )
  document.addEventListener(
    'social:toggle-poll-panel',
    () => {
      if (!pollBuilder) return
      modalPollOpen = !modalPollOpen
      pollBuilder.hidden = !modalPollOpen
      updateModalSubmit()
    },
    { signal }
  )
  document.addEventListener(
    'social:remove-poll',
    () => {
      if (!pollBuilder) return
      modalPollOpen = false
      pollBuilder.hidden = true
      updateModalSubmit()
    },
    { signal }
  )
  document.addEventListener(
    'social:update-poll-builder',
    () => updateModalSubmit(),
    { signal }
  )
  document.addEventListener(
    'social:add-preset-photo',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ src?: string; alt?: string; caption?: string }>
      ).detail
      if (!detail || !photoDraft || !pdImg) return
      modalPhoto = {
        src: detail.src ?? '',
        alt: detail.alt ?? '',
        caption: detail.caption ?? ''
      }
      pdImg.src = modalPhoto.src
      pdImg.alt = modalPhoto.alt
      if (pdAlt) pdAlt.value = modalPhoto.alt
      photoDraft.hidden = false
      if (photoDrawer) photoDrawer.hidden = true
      updateModalSubmit()
    },
    { signal }
  )
  document.addEventListener(
    'social:add-photo-url',
    () => {
      if (!photoUrlInput || !photoDraft || !pdImg) return
      const url = photoUrlInput.value.trim()
      if (url.startsWith('https://') || url.startsWith('http://')) {
        modalPhoto = { src: url, alt: '', caption: '' }
        pdImg.src = url
        pdImg.alt = ''
        if (pdAlt) pdAlt.value = ''
        photoUrlInput.value = ''
        photoDraft.hidden = false
        if (photoDrawer) photoDrawer.hidden = true
        updateModalSubmit()
      }
    },
    { signal }
  )
  document.addEventListener(
    'social:remove-draft-photo',
    () => {
      if (!photoDraft) return
      modalPhoto = null
      photoDraft.hidden = true
      updateModalSubmit()
    },
    { signal }
  )
  document.addEventListener(
    'social:close-alt-popover',
    () => {
      if (altPop) altPop.hidden = true
    },
    { signal }
  )
  document.addEventListener(
    'social:close-lightbox',
    () => lightbox?.close(),
    { signal }
  )
  document.addEventListener(
    'social:prev-lightbox',
    () => {
      if (lightboxItems.length > 1) {
        lightboxIndex =
          (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length
        renderLightbox()
      }
    },
    { signal }
  )
  document.addEventListener(
    'social:next-lightbox',
    () => {
      if (lightboxItems.length > 1) {
        lightboxIndex = (lightboxIndex + 1) % lightboxItems.length
        renderLightbox()
      }
    },
    { signal }
  )
  document.addEventListener(
    'social:submit-modal-post',
    () => {
      if (!feedEl) return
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

      if (!primary && !modalPhoto && !poll && !modalQuote) return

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
      const node = buildUserPostNode(newPost, members)
      feedEl.prepend(node)
      composeDialog?.close()
      resetAllFilters()
      showToast(rest.length > 0 ? 'Thread published' : 'Note published')
    },
    { signal }
  )
  document.addEventListener(
    'social:select-tab',
    (ev) => {
      const detail = (
        ev as CustomEvent<{ tab?: string; btn?: HTMLButtonElement }>
      ).detail
      if (!detail?.tab) return
      activeTab = detail.tab as FeedTab
      for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-tab]')) {
        const isActive = btn === detail.btn
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
      }
      applyFilters()
    },
    { signal }
  )
  document.addEventListener(
    'social:toggle-density',
    () => {
      const next = state.density === 'compact' ? 'comfortable' : 'compact'
      state.density = next
      saveState(state)
      root.dataset.density = next
      root
        .querySelector('#soc-density-toggle')
        ?.setAttribute('aria-pressed', next === 'compact' ? 'true' : 'false')
      showToast(next === 'compact' ? 'Compact view' : 'Comfortable view')
    },
    { signal }
  )

  return () => {
    controller.abort()
    if (root.__socialRt === rt) {
      delete root.__socialRt
    }
  }
}
