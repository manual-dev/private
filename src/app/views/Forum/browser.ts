import * as composerCss from './Composer/style.css'
import * as contextPaneCss from './ContextPane/style.css'
import * as oPCss from './OP/style.css'
import * as replyCss from './Reply/style.css'
import * as threadListCss from './ThreadList/style.css'
import * as css from './style.css'
const FORUM_STORE_KEY = 'forum_state_v2'
const SWAP_MS = 120
const FLASH_MS = 1400
const COPY_RESET_MS = 1400
const POP_MS = 280
const CONTEXT_BP = 1240
const LIST_BP = 960

const FR_ESCAPE_RE = /[&<>"']/g
const FR_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}
const FR_CSS_TOKEN_RE =
  /(@[a-z-]+)|(--[a-z0-9-]+|[a-z-]+(?=\s*:))|\b(calc|var|none|auto|grid|rgba|color-mix|srgb|transparent)\b/gi
const FR_INLINE_RE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|#[0-9]{4}|@[a-zA-Z0-9_]+)/g
const FR_LINE_RE = /\r?\n/
const FR_PARA_RE = /\r?\n\s*\r?\n/
const FR_AC_TRIGGER_RE = /(?:^|\s)([@#])([a-zA-Z0-9_-]*)$/

interface FrMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  online?: boolean
  illustrated?: boolean
  bio: string
  location: string
  joined: string
  threadsCount: number
  repliesCount: number
  solutionsCount: number
}

interface FrCode {
  filename: string
  language: string
  code: string
}

interface FrFigure {
  src: string
  alt: string
  caption: string
}

interface FrPollOption {
  id: string
  label: string
  votes: number
}

interface FrPoll {
  question: string
  statusLabel: string
  closesIn: string
  options: FrPollOption[]
}

interface FrReaction {
  emoji: string
  count: number
  active?: boolean
}

interface FrReply {
  id: string
  authorId: string
  time: string
  createdAt: number
  votes: number
  upvoted?: boolean
  isSolution?: boolean
  paragraphs: string[]
  code?: FrCode
  reactions?: FrReaction[]
  children?: FrReply[]
  isOwn?: boolean
}

interface FrThread {
  id: string
  num: string
  channel: string
  kind: string
  title: string
  preview: string
  authorId: string
  time: string
  updatedLabel: string
  createdLabel: string
  createdAt: number
  views: string
  readTime: string
  pinned?: boolean
  solved?: boolean
  unread?: boolean
  saved?: boolean
  votes: number
  upvoted?: boolean
  tags: string[]
  relatedIds: string[]
  opParagraphs: string[]
  figure?: FrFigure
  code?: FrCode
  poll?: FrPoll
  reactions: FrReaction[]
  replies: FrReply[]
}

interface FrChannel {
  id: string
  label: string
}

interface FrPayload {
  currentUserId: string
  channels: FrChannel[]
  members: Record<string, FrMember>
  threads: FrThread[]
  reactions: string[]
}

interface FrPersistedState {
  savedIds?: string[]
  unreadMap?: Record<string, boolean>
  pollVotes?: Record<string, string>
  extraThreads?: FrThread[]
  addedReplies?: Record<string, { parentId: string | null; reply: FrReply }[]>
  solutionMap?: Record<string, string | null>
  activeThreadId?: string
}

interface FrState {
  payload: FrPayload
  threads: FrThread[]
  activeThreadId: string
  channelFilter: string
  statusFilter: string
  searchTerm: string
  authorFilter: string | null
  tagFilter: string | null
  queueSort: 'active' | 'top' | 'new'
  replySort: 'oldest' | 'newest' | 'top'
  allCollapsed: boolean
  savedSet: Set<string>
  pollVotes: Record<string, string>
  unreadMap: Record<string, boolean>
  solutionMap: Record<string, string | null>
  addedReplies: Record<string, { parentId: string | null; reply: FrReply }[]>
  extraThreads: FrThread[]
  activeMemberId: string | null
  activeInlineComposer: HTMLElement | null
  quoteDraft: { author: string; handle: string; text: string } | null
  pickerTarget: { replyId: string | null; op: boolean } | null
  palIdx: number
  acMatches: { insert: string; label: string; sub: string }[]
  acIndex: number
  acRange: { start: number; end: number } | null
  threadSeq: number
  replySeq: number
  maxScroll: number
  scrollRaf: number
}

interface FrElements {
  root: HTMLElement
  queueEl: HTMLElement | null
  listCount: HTMLElement | null
  listHeading: HTMLElement | null
  listEmpty: HTMLElement | null
  filterInput: HTMLInputElement | null
  statusTabs: HTMLElement | null
  tabGlider: HTMLElement | null
  sortLabel: HTMLElement | null
  paneBar: HTMLElement | null
  paneCrumb: HTMLElement | null
  paneLiveTitle: HTMLElement | null
  paneStatus: HTMLElement | null
  jumpSolBtn: HTMLElement | null
  bookmarkBtn: HTMLElement | null
  watchBtn: HTMLElement | null
  readProgress: HTMLElement | null
  threadScroll: HTMLElement | null
  readingCol: HTMLElement | null
  threadHead: HTMLElement | null
  threadEyebrow: HTMLElement | null
  threadTitle: HTMLElement | null
  metaReplies: HTMLElement | null
  metaViews: HTMLElement | null
  metaRead: HTMLElement | null
  metaUpdated: HTMLElement | null
  toggleUnreadBtn: HTMLElement | null
  opEl: HTMLElement | null
  pollMount: HTMLElement | null
  solSummary: HTMLElement | null
  solExcerpt: HTMLElement | null
  solLabel: HTMLElement | null
  repliesLabel: HTMLElement | null
  repliesContainer: HTMLElement | null
  collapseAllBtn: HTMLElement | null
  replyInput: HTMLTextAreaElement | null
  replyPreview: HTMLElement | null
  replyAc: HTMLElement | null
  quoteBanner: HTMLElement | null
  quoteLabel: HTMLElement | null
  ctxTitle: HTMLElement | null
  ctxOverview: HTMLElement | null
  ctxProfile: HTMLElement | null
  outlineEl: HTMLElement | null
  participantsEl: HTMLElement | null
  relatedEl: HTMLElement | null
  tagsEl: HTMLElement | null
  reactPopover: HTMLElement | null
  altPopover: HTMLElement | null
  altText: HTMLElement | null
  ntModal: HTMLElement | null
  ntForm: HTMLFormElement | null
  ntChannel: HTMLSelectElement | null
  ntKind: HTMLSelectElement | null
  ntTitle: HTMLInputElement | null
  ntBody: HTMLTextAreaElement | null
  ntCodeFields: HTMLElement | null
  ntCodeFile: HTMLInputElement | null
  ntCodeBody: HTMLTextAreaElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

type ForumRuntime = { root: HTMLElement; els: FrElements; state: FrState }
type ForumRoot = HTMLElement & { __forumRt?: ForumRuntime }

function getForumRt(): ForumRuntime | null {
  return (document.getElementById('forum') as ForumRoot | null)?.__forumRt ?? null
}

function frEscape(value: string): string {
  return String(value).replace(
    FR_ESCAPE_RE,
    (ch) => FR_ESCAPE_MAP[ch] ?? ch
  )
}

function frToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function frLoadPersisted(): FrPersistedState {
  try {
    const raw = JSON.parse(localStorage.getItem(FORUM_STORE_KEY) || 'null')
    if (raw && typeof raw === 'object') {
      return raw as FrPersistedState
    }
  } catch {
    return {}
  }
  return {}
}

function frSavePersisted(state: FrState): void {
  try {
    const data: FrPersistedState = {
      savedIds: Array.from(state.savedSet),
      unreadMap: state.unreadMap,
      pollVotes: state.pollVotes,
      extraThreads: state.extraThreads,
      addedReplies: state.addedReplies,
      solutionMap: state.solutionMap,
      activeThreadId: state.activeThreadId
    }
    localStorage.setItem(FORUM_STORE_KEY, JSON.stringify(data))
  } catch {
    return
  }
}

function frGetChannelLabel(state: FrState, id: string): string {
  return state.payload.channels.find((ch) => ch.id === id)?.label ?? id
}

function frGetKindLabel(kind: string): string {
  if (kind === 'question') {
    return 'Question'
  }
  if (kind === 'rfc') {
    return 'RFC'
  }
  if (kind === 'release') {
    return 'Release'
  }
  return 'Discussion'
}

function frGetKindSvg(kind: string, size = 12): string {
  if (kind === 'question') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>`
  }
  if (kind === 'rfc') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M18 8.5v1a4 4 0 0 1-4 4H8.5"/></svg>`
  }
  if (kind === 'release') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 15-6v14L3 13v-2Z"/><path d="M7 14v5a1 1 0 0 0 1 1h2"/></svg>`
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H6l-3 2 1-4.2A8 8 0 1 1 21 12Z"/></svg>`
}

function frCountReplies(replies: FrReply[]): number {
  let total = 0
  for (const reply of replies) {
    total += 1
    if (reply.children?.length) {
      total += frCountReplies(reply.children)
    }
  }
  return total
}

function frFindReply(replies: FrReply[], id: string): FrReply | undefined {
  for (const reply of replies) {
    if (reply.id === id) {
      return reply
    }
    if (reply.children?.length) {
      const found = frFindReply(reply.children, id)
      if (found) {
        return found
      }
    }
  }
  return undefined
}

function frFindSolution(replies: FrReply[]): FrReply | undefined {
  for (const reply of replies) {
    if (reply.isSolution) {
      return reply
    }
    if (reply.children?.length) {
      const nested = frFindSolution(reply.children)
      if (nested) {
        return nested
      }
    }
  }
  return undefined
}

function frClearSolution(replies: FrReply[]): void {
  for (const reply of replies) {
    reply.isSolution = false
    if (reply.children?.length) {
      frClearSolution(reply.children)
    }
  }
}

function frCollectParticipants(
  state: FrState,
  thread: FrThread
): { member: FrMember; count: number }[] {
  const counts = new Map<string, number>()
  counts.set(thread.authorId, 1)
  const stack = [...thread.replies]
  while (stack.length) {
    const item = stack.pop()
    if (!item) {
      continue
    }
    counts.set(item.authorId, (counts.get(item.authorId) ?? 0) + 1)
    if (item.children) {
      for (const child of item.children) {
        stack.push(child)
      }
    }
  }
  const list: { member: FrMember; count: number }[] = []
  for (const [id, count] of counts.entries()) {
    const member = state.payload.members[id]
    if (member) {
      list.push({ member, count })
    }
  }
  return list.sort((a, b) => b.count - a.count)
}

function frRenderInline(state: FrState, raw: string): string {
  const parts = raw.split(FR_INLINE_RE)
  return parts
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return `<strong>${frEscape(part.slice(2, -2))}</strong>`
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return `<em>${frEscape(part.slice(1, -1))}</em>`
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return `<code>${frEscape(part.slice(1, -1))}</code>`
      }
      if (part.startsWith('#') && part.length === 5) {
        const match = state.threads.find((t) => t.num === part)
        return match
          ? `<a href="/forum/${encodeURIComponent(match.id)}" class="${css.inlineRef}" data-open-thread="${frEscape(match.id)}">${frEscape(part)}</a>`
          : `<span class="${css.inlineRef}">${frEscape(part)}</span>`
      }
      if (part.startsWith('@') && part.length > 1) {
        const lower = part.toLowerCase()
        const member = Object.values(state.payload.members).find(
          (m) => m.handle.toLowerCase() === lower
        )
        return `<button type="button" class="${css.inlineRef}" data-variant="mention" data-open-member="${frEscape(member?.id ?? '')}">${frEscape(part)}</button>`
      }
      return frEscape(part)
    })
    .join('')
}

function frRenderMarkdown(state: FrState, raw: string): string {
  const out: string[] = []
  for (const line of raw.split(FR_LINE_RE)) {
    const trimmed = line.trim()
    if (!trimmed) {
      continue
    }
    if (trimmed.startsWith('> ')) {
      out.push(`<blockquote>${frRenderInline(state, trimmed.slice(2))}</blockquote>`)
    } else {
      out.push(`<p>${frRenderInline(state, trimmed)}</p>`)
    }
  }
  return out.join('') || '<p><em>Nothing to preview yet.</em></p>'
}

function frHighlightCss(codeEl: Element): void {
  if (!(codeEl instanceof HTMLElement) || codeEl.dataset.hl === 'true') {
    return
  }
  codeEl.dataset.hl = 'true'
  const src = codeEl.textContent || ''
  let out = ''
  let last = 0
  FR_CSS_TOKEN_RE.lastIndex = 0
  let match = FR_CSS_TOKEN_RE.exec(src)
  while (match !== null) {
    out += frEscape(src.slice(last, match.index))
    if (match[1]) {
      out += `<span class="${css.tkAt}">${frEscape(match[1])}</span>`
    } else if (match[2]) {
      out += `<span class="${css.tkProp}">${frEscape(match[2])}</span>`
    } else if (match[3]) {
      out += `<span class="${css.tkVal}">${frEscape(match[3])}</span>`
    }
    last = FR_CSS_TOKEN_RE.lastIndex
    match = FR_CSS_TOKEN_RE.exec(src)
  }
  out += frEscape(src.slice(last))
  codeEl.innerHTML = out
}

function frBuildCodeHtml(code: FrCode): string {
  return `<div class="${css.codeWrap}" data-code-wrap="true"><div class="${css.codeTop}"><span class="${css.codeFile}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>${frEscape(code.filename)}</span><button type="button" class="${css.copyCode}" data-action="copy-code">Copy</button></div><pre><code data-lang="${frEscape(code.language)}">${frEscape(code.code)}</code></pre></div>`
}

function frBuildPollHtml(state: FrState, thread: FrThread): string {
  if (!thread.poll) {
    return ''
  }
  const picked = state.pollVotes[thread.id]
  const totalBase = thread.poll.options.reduce((sum, o) => sum + o.votes, 0)
  const total = totalBase + (picked ? 1 : 0)
  const optionsHtml = thread.poll.options
    .map((opt) => {
      const votes = opt.votes + (picked === opt.id ? 1 : 0)
      const pct = total > 0 ? Math.round((votes / total) * 100) : 0
      const selected = picked === opt.id
      return `<button type="button" class="${oPCss.pollOpt}" data-selected="${selected}" data-action="vote-poll" data-option-id="${frEscape(opt.id)}" style="--poll-pct:${pct}%"><span class="${oPCss.pollFill}" aria-hidden="true"></span><span class="${oPCss.pollLabel}">${frEscape(opt.label)}</span><span class="${oPCss.pollPct}">${pct}%</span></button>`
    })
    .join('')
  return `<div class="${oPCss.poll}" data-has-vote="${picked ? 'true' : 'false'}"><div class="${oPCss.pollHead}"><span class="${oPCss.pollQ}">${frEscape(thread.poll.question)}</span><span class="${oPCss.pollMeta}">${frEscape(thread.poll.statusLabel)} · ${total} votes · ${frEscape(thread.poll.closesIn)}</span></div><div class="${oPCss.pollOpts}">${optionsHtml}</div></div>`
}

function frBuildReactionButtons(
  reactions: FrReaction[],
  actionName: string,
  replyId?: string
): string {
  const idAttr = replyId ? `data-reply-id="${frEscape(replyId)}"` : ''
  return reactions
    .map(
      (r) =>
        `<button type="button" class="${css.actReact}" data-action="${actionName}" ${idAttr} data-emoji="${frEscape(r.emoji)}" aria-pressed="${r.active ? 'true' : 'false'}">${frEscape(r.emoji)} <span>${r.count}</span></button>`
    )
    .join('')
}

function frBuildReplyHtml(
  state: FrState,
  reply: FrReply,
  opAuthorId: string,
  isChild: boolean
): string {
  const author = state.payload.members[reply.authorId]
  if (!author) {
    return ''
  }
  const hasChildren = Boolean(reply.children?.length)
  const desc = frCountReplies(reply.children ?? [])
  const descLabel = `${desc} ${desc === 1 ? 'reply' : 'replies'}`
  const roleTag =
    reply.authorId === opAuthorId
      ? `<span class="${css.roleTag}">Author</span>`
      : author.role
        ? `<span class="${css.roleTag}" data-variant="subtle">${frEscape(author.role)}</span>`
        : ''
  const acceptedFlag = reply.isSolution
    ? `<span class="${replyCss.acceptedFlag}"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.3-5.3 5.3a1 1 0 0 1-1.4 0l-2.7-2.7a1 1 0 1 1 1.4-1.4l2 2 4.6-4.6a1 1 0 0 1 1.4 1.4Z"/></svg>Accepted answer</span>`
    : ''
  const paragraphsHtml = reply.paragraphs
    .map((p) => {
      if (p.startsWith('> ')) {
        return `<blockquote>${frRenderInline(state, p.slice(2))}</blockquote>`
      }
      return `<p>${frRenderInline(state, p)}</p>`
    })
    .join('')
  const codeHtml = reply.code ? frBuildCodeHtml(reply.code) : ''
  const childrenHtml = hasChildren
    ? `<div class="${css.childrenCollapse}"><div class="${css.childrenClip}"><div class="${css.children}" data-children="true">${(reply.children ?? []).map((c) => frBuildReplyHtml(state, c, opAuthorId, true)).join('')}</div></div></div>`
    : ''
  const elbows = isChild
    ? `<button type="button" class="${css.branchElbow}" data-action="toggle-collapse" data-elbow="true" aria-label="Fold parent branch"></button><button type="button" class="${css.siblingTrunk}" data-action="toggle-collapse" data-trunk="true" aria-label="Fold parent branch"></button>`
    : ''
  const spine = hasChildren
    ? `<button type="button" class="${css.spineBtn}" data-action="toggle-collapse" aria-label="Toggle replies under ${frEscape(author.name)}" title="Fold branch"><span class="${css.spinePill}" aria-hidden="true"><span class="${css.icMinus}">−</span><span class="${css.icPlus}">+</span></span><span class="${css.spineLine}" aria-hidden="true"></span></button>`
    : ''
  const collapseBtn = hasChildren
    ? `<button type="button" class="${css.actPlain}" data-variant="collapse-inline" data-action="toggle-collapse">Hide ${descLabel}</button>`
    : ''
  const stubBtn = hasChildren
    ? `<button type="button" class="${css.collapsedStub}" data-action="toggle-collapse"><span class="${replyCss.stubIcon}" aria-hidden="true">+</span><span >Show ${descLabel}</span></button>`
    : ''
  const reactions = frBuildReactionButtons(
    reply.reactions ?? [],
    'toggle-reaction',
    reply.id
  )
  const avatarAttrs = `${isChild ? ' data-size="sm"' : ''} data-illus="${Boolean(author.illustrated)}"`
  const onlineDot = author.online
    ? `<span class="${css.dotOnline}"${isChild ? ' data-size="sm"' : ''} aria-hidden="true"></span>`
    : ''
  const nodeId = reply.isSolution ? 'accepted-solution' : reply.id
  const solBtnVariant = reply.isSolution ? ' data-variant="solution"' : ''

  return `<article class="${css.node}" data-child="${isChild}" data-solution="${Boolean(reply.isSolution)}" id="${frEscape(nodeId)}" data-node="true" data-reply-id="${frEscape(reply.id)}"${hasChildren ? ' data-has-children="true"' : ''} data-collapsed="false">${elbows}<div class="${css.nodeRow}" data-node-row="true"><div class="${css.nodeGutter}"><button type="button" class="${css.avBtn}" data-open-member="${frEscape(author.id)}" aria-label="View ${frEscape(author.name)}'s profile"><img src="${frEscape(author.avatar)}" alt="${frEscape(author.name)}" class="${css.avatar}"${avatarAttrs} />${onlineDot}</button>${spine}</div><div class="${css.nodeBody}" data-node-body="true"><div class="${css.byline}"><button type="button" class="${css.authorName}" data-open-member="${frEscape(author.id)}" data-author-name="true">${frEscape(author.name)}</button>${roleTag}<span class="${css.handle}">${frEscape(author.handle)}</span><span class="${css.sep}">·</span><time class="${css.time}">${frEscape(reply.time)}</time>${acceptedFlag}</div><div class="${css.prose}">${paragraphsHtml}${codeHtml}</div><div class="${css.actions}" data-actions="true"><button type="button" class="${css.actVote}" data-action="vote-reply" data-reply-id="${frEscape(reply.id)}" aria-pressed="${reply.upvoted ? 'true' : 'false'}"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 6 4 16h16L12 6Z"/></svg><span>${reply.votes}</span></button>${reactions}<button type="button" class="${css.actIcon}" data-action="open-react-picker" data-reply-id="${frEscape(reply.id)}" aria-label="Add reaction" title="Add reaction"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg></button><button type="button" class="${css.actPlain}" data-action="inline-reply" data-reply-id="${frEscape(reply.id)}">Reply</button><button type="button" class="${css.actPlain}" data-action="quote-reply" data-reply-id="${frEscape(reply.id)}">Quote</button><button type="button" class="${css.actPlain}"${solBtnVariant} data-action="mark-solution" data-reply-id="${frEscape(reply.id)}">${reply.isSolution ? 'Unmark answer' : 'Mark answer'}</button>${collapseBtn}</div>${stubBtn}</div></div>${childrenHtml}</article>`
}

function frGetElements(root: HTMLElement): FrElements {
  return {
    root,
    queueEl: root.querySelector('#fr-queue'),
    listCount: root.querySelector('#fr-list-count'),
    listHeading: root.querySelector('#fr-list-heading'),
    listEmpty: root.querySelector('#fr-list-empty'),
    filterInput: root.querySelector('#fr-filter-input'),
    statusTabs: root.querySelector('#fr-status-tabs'),
    tabGlider: root.querySelector('#fr-tab-glider'),
    sortLabel: root.querySelector('#fr-queue-sort-label'),
    paneBar: root.querySelector('#fr-pane-bar'),
    paneCrumb: root.querySelector('#fr-pane-crumb'),
    paneLiveTitle: root.querySelector('#fr-pane-live-title'),
    paneStatus: root.querySelector('#fr-pane-status'),
    jumpSolBtn: root.querySelector('#fr-jump-solution'),
    bookmarkBtn: root.querySelector('#fr-bookmark-btn'),
    watchBtn: root.querySelector('#fr-watch-btn'),
    readProgress: root.querySelector('#fr-read-progress'),
    threadScroll: root.querySelector('#fr-thread-scroll'),
    readingCol: root.querySelector('#fr-reading-column'),
    threadHead: root.querySelector('#fr-thread-head'),
    threadEyebrow: root.querySelector('#fr-thread-eyebrow'),
    threadTitle: root.querySelector('#fr-thread-title'),
    metaReplies: root.querySelector('#fr-meta-replies'),
    metaViews: root.querySelector('#fr-meta-views'),
    metaRead: root.querySelector('#fr-meta-read'),
    metaUpdated: root.querySelector('#fr-meta-updated'),
    toggleUnreadBtn: root.querySelector('#fr-toggle-unread'),
    opEl: root.querySelector('#fr-thread-op'),
    pollMount: root.querySelector('#fr-poll-mount'),
    solSummary: root.querySelector('#fr-solution-summary'),
    solExcerpt: root.querySelector('#fr-sol-excerpt'),
    solLabel: root.querySelector(`.${oPCss.solLabel}`),
    repliesLabel: root.querySelector('#fr-replies-label'),
    repliesContainer: root.querySelector('#fr-replies-container'),
    collapseAllBtn: root.querySelector('#fr-collapse-all'),
    replyInput: root.querySelector('#fr-reply-input'),
    replyPreview: root.querySelector('#fr-reply-preview'),
    replyAc: root.querySelector('#fr-reply-ac'),
    quoteBanner: root.querySelector('#fr-quote-banner'),
    quoteLabel: root.querySelector('#fr-quote-label'),
    ctxTitle: root.querySelector('#fr-ctx-title'),
    ctxOverview: root.querySelector('#fr-ctx-overview'),
    ctxProfile: root.querySelector('#fr-ctx-profile'),
    outlineEl: root.querySelector('#fr-outline'),
    participantsEl: root.querySelector('#fr-participants'),
    relatedEl: root.querySelector('#fr-related'),
    tagsEl: root.querySelector('#fr-ctx-tags'),
    reactPopover: root.querySelector('#fr-react-popover'),
    altPopover: root.querySelector('#fr-alt-popover'),
    altText: root.querySelector('#fr-alt-text'),
    ntModal: root.querySelector('#fr-new-thread-modal'),
    ntForm: root.querySelector('#fr-new-thread-form'),
    ntChannel: root.querySelector('#fr-nt-channel'),
    ntKind: root.querySelector('#fr-nt-kind'),
    ntTitle: root.querySelector('#fr-nt-title'),
    ntBody: root.querySelector('#fr-nt-body'),
    ntCodeFields: root.querySelector('#fr-nt-code-fields'),
    ntCodeFile: root.querySelector('#fr-nt-code-file'),
    ntCodeBody: root.querySelector('#fr-nt-code-body'),
    palette: root.querySelector('#fr-palette'),
    palInput: root.querySelector('#fr-palette-input'),
    palList: root.querySelector('#fr-palette-list')
  }
}

function frGetActiveThread(state: FrState): FrThread {
  return (
    state.threads.find((t) => t.id === state.activeThreadId) ??
    state.threads[0]
  )
}

function frIsThreadUnread(state: FrState, thread: FrThread): boolean {
  return thread.id in state.unreadMap
    ? state.unreadMap[thread.id]
    : Boolean(thread.unread)
}

function frMoveTabGlider(els: FrElements): void {
  if (!els.tabGlider || !els.statusTabs) {
    return
  }
  const active = els.statusTabs.querySelector<HTMLElement>(
    `.${threadListCss.stBtn}[data-active="true"]`
  )
  if (!active || active.offsetWidth === 0) {
    return
  }
  els.tabGlider.style.width = `${active.offsetWidth}px`
  els.tabGlider.style.transform = `translate3d(${active.offsetLeft - 2}px, 0, 0)`
}

function frUpdateScrollUI(els: FrElements, state: FrState): void {
  if (!els.threadScroll || !els.readProgress) {
    return
  }
  state.maxScroll = Math.max(
    1,
    els.threadScroll.scrollHeight - els.threadScroll.clientHeight
  )
  const ratio = Math.min(
    1,
    Math.max(0, els.threadScroll.scrollTop / state.maxScroll)
  )
  els.readProgress.style.transform = `scaleX(${ratio})`
  els.readProgress.style.opacity =
    els.threadScroll.scrollTop > 18 && state.maxScroll > 60 ? '0.65' : '0'
}

function frRenderQueue(els: FrElements, state: FrState): void {
  if (!els.queueEl) {
    return
  }
  const query = state.searchTerm.trim().toLowerCase()
  const unreadTotal = state.threads.filter((t) =>
    frIsThreadUnread(state, t)
  ).length
  const unreadBtn = els.root.querySelector<HTMLElement>(
    '[data-list-filter="unread"]'
  )
  if (unreadBtn) {
    unreadBtn.textContent = unreadTotal > 0 ? `Unread (${unreadTotal})` : 'Unread'
  }

  let filtered = state.threads.filter((t) => {
    const unread = frIsThreadUnread(state, t)
    const matchChannel =
      state.channelFilter === 'all' || t.channel === state.channelFilter
    const matchStatus =
      state.statusFilter === 'all' ||
      (state.statusFilter === 'unread' && unread) ||
      (state.statusFilter === 'solved' && Boolean(t.solved)) ||
      (state.statusFilter === 'saved' && state.savedSet.has(t.id))
    const matchAuthor = !state.authorFilter || t.authorId === state.authorFilter
    const matchTag = !state.tagFilter || t.tags.includes(state.tagFilter)
    if (!matchChannel || !matchStatus || !matchAuthor || !matchTag) {
      return false
    }
    if (!query) {
      return true
    }
    const authorName = state.payload.members[t.authorId]?.name.toLowerCase() ?? ''
    return (
      t.title.toLowerCase().includes(query) ||
      t.preview.toLowerCase().includes(query) ||
      t.num.toLowerCase().includes(query) ||
      authorName.includes(query) ||
      t.tags.some((tag) => tag.toLowerCase().includes(query))
    )
  })

  if (state.queueSort === 'top') {
    filtered = [...filtered].sort((a, b) => b.votes - a.votes)
  } else if (state.queueSort === 'new') {
    filtered = [...filtered].sort((a, b) => b.createdAt - a.createdAt)
  }

  els.queueEl.innerHTML = filtered
    .map((t) => {
      const participants = frCollectParticipants(state, t)
      const replies = frCountReplies(t.replies)
      const unread = frIsThreadUnread(state, t)
      const active = t.id === state.activeThreadId
      const avatars = participants
        .slice(0, 3)
        .map(
          ({ member }) =>
            `<img src="${frEscape(member.avatar)}" alt="" data-illus="${Boolean(member.illustrated)}" />`
        )
        .join('')
      const pin = t.pinned
        ? `<span class="${threadListCss.qPin}" title="Pinned"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 3v2h-1l1 6 3 2v2h-6v6l-1 1-1-1v-6H5v-2l3-2 1-6H8V3h8Z"/></svg></span>`
        : ''
      const dot = unread
        ? `<span class="${threadListCss.qUnreadDot}" title="Unread"></span>`
        : ''
      const solved = t.solved
        ? `<span class="${threadListCss.qSolved}" title="Solved"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.3-5.3 5.3a1 1 0 0 1-1.4 0l-2.7-2.7a1 1 0 1 1 1.4-1.4l2 2 4.6-4.6a1 1 0 0 1 1.4 1.4Z"/></svg></span>`
        : ''

      return `<a href="/forum/${encodeURIComponent(t.id)}" class="${css.qRow}" data-thread-id="${frEscape(t.id)}" data-unread="${unread ? 'true' : 'false'}" data-active="${active ? 'true' : 'false'}"><div class="${css.qTop}"><div class="${css.qTopLeft}"><span class="${css.qKind}" data-kind="${frEscape(t.kind)}">${frGetKindSvg(t.kind, 12)}<span>${frEscape(t.num)}</span></span>${pin}${dot}</div><time class="${css.qTime}">${frEscape(t.time)}</time></div><strong class="${css.qTitle}">${frEscape(t.title)}</strong><p class="${css.qPreview}">${frEscape(t.preview)}</p><div class="${css.qFoot}"><div class="${css.qStack}" aria-hidden="true">${avatars}</div><span class="${css.qChannel}">${frEscape(frGetChannelLabel(state, t.channel))}</span><span class="${css.qSpacer}"></span>${solved}<span class="${css.qStat}" title="Votes"><svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z"/></svg>${t.votes}</span><span class="${css.qStat}" title="Replies"><svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>${replies}</span></div></a>`
    })
    .join('')

  if (els.listCount) {
    els.listCount.textContent = String(filtered.length)
  }
  if (els.listHeading) {
    if (state.authorFilter) {
      els.listHeading.textContent =
        state.payload.members[state.authorFilter]?.name ?? 'Author'
    } else if (state.tagFilter) {
      els.listHeading.textContent = `#${state.tagFilter}`
    } else if (state.channelFilter !== 'all') {
      els.listHeading.textContent = frGetChannelLabel(
        state,
        state.channelFilter
      )
    } else {
      els.listHeading.textContent = 'Discussions'
    }
  }
  if (els.listEmpty) {
    els.listEmpty.hidden = filtered.length > 0
  }
  if (els.sortLabel) {
    els.sortLabel.textContent =
      state.queueSort === 'top'
        ? 'Top'
        : state.queueSort === 'new'
          ? 'New'
          : 'Active'
  }
  for (const chBtn of els.root.querySelectorAll<HTMLElement>(
    '[data-channel-filter]'
  )) {
    chBtn.setAttribute(
      'aria-selected',
      String(chBtn.dataset.channelFilter === state.channelFilter)
    )
  }
  for (const stBtn of els.root.querySelectorAll<HTMLElement>(
    '[data-list-filter]'
  )) {
    if (stBtn.dataset.listFilter === state.statusFilter) {
      stBtn.dataset.active = 'true'
    } else {
      delete stBtn.dataset.active
    }
  }
  requestAnimationFrame(() => frMoveTabGlider(els))
}

function frRenderContextOverview(els: FrElements, state: FrState): void {
  const thread = frGetActiveThread(state)
  const solution = frFindSolution(thread.replies)
  const totalReplies = frCountReplies(thread.replies)
  const participants = frCollectParticipants(state, thread)

  if (els.outlineEl) {
    const items = [
      `<button type="button" class="${css.outlineBtn}" data-jump-anchor="fr-thread-head">Original post</button>`
    ]
    if (thread.poll) {
      items.push(
        `<button type="button" class="${css.outlineBtn}" data-jump-anchor="fr-poll-mount">Decision poll</button>`
      )
    }
    if (solution) {
      items.push(
        `<button type="button" class="${css.outlineBtn}" data-variant="solved" data-jump-anchor="accepted-solution">Accepted answer</button>`
      )
    }
    items.push(
      `<button type="button" class="${css.outlineBtn}" data-jump-anchor="fr-replies-container">Replies (${totalReplies})</button>`
    )
    items.push(
      `<button type="button" class="${css.outlineBtn}" data-jump-anchor="fr-composer">Write reply</button>`
    )
    els.outlineEl.innerHTML = items.join('')
  }

  if (els.participantsEl) {
    els.participantsEl.innerHTML = participants
      .map(
        ({ member, count }) =>
          `<button type="button" class="${contextPaneCss.participantRow}" data-open-member="${frEscape(member.id)}"><img src="${frEscape(member.avatar)}" alt="${frEscape(member.name)}" class="${css.avatar}" data-size="sm" data-illus="${Boolean(member.illustrated)}" /><span class="${contextPaneCss.pCopy}"><strong>${frEscape(member.name)}</strong><span>${frEscape(member.role ?? member.handle)}</span></span><span class="${contextPaneCss.pCount}">${count}</span></button>`
      )
      .join('')
  }

  if (els.relatedEl) {
    const html = thread.relatedIds
      .map((id) => state.threads.find((t) => t.id === id))
      .filter((t): t is FrThread => Boolean(t))
      .map(
        (t) =>
          `<a href="/forum/${encodeURIComponent(t.id)}" class="${contextPaneCss.relatedRow}" data-open-thread="${frEscape(t.id)}"><span class="${contextPaneCss.relNum}">${frEscape(t.num)}</span><span class="${contextPaneCss.relTitle}">${frEscape(t.title)}</span></a>`
      )
      .join('')
    els.relatedEl.innerHTML =
      html || `<span class="${css.handle}">No linked threads yet.</span>`
  }

  if (els.tagsEl) {
    els.tagsEl.innerHTML = thread.tags
      .map(
        (tag) =>
          `<a href="/forum?tag=${encodeURIComponent(tag)}" class="${contextPaneCss.tagChip}" data-filter-tag="${frEscape(tag)}">#${frEscape(tag)}</a>`
      )
      .join('')
  }
}

function frShowMemberProfile(
  els: FrElements,
  state: FrState,
  memberId: string
): void {
  const member = state.payload.members[memberId]
  if (!member || !els.ctxProfile || !els.ctxOverview || !els.ctxTitle) {
    return
  }
  state.activeMemberId = memberId
  els.ctxTitle.textContent = 'Member profile'
  els.ctxOverview.hidden = true
  els.ctxProfile.hidden = false
  const filteringThis = state.authorFilter === memberId
  els.ctxProfile.innerHTML = `<button type="button" class="${css.profileBack}" data-action="back-to-context">← Back to Context</button><div class="${css.profCard}"><div class="${css.profBanner}"><img src="${frEscape(member.banner)}" alt="" /></div><img src="${frEscape(member.avatar)}" alt="${frEscape(member.name)}" class="${css.profAvatar}" data-illus="${Boolean(member.illustrated)}" /><div><h3 class="${css.profName}">${frEscape(member.name)}</h3><div class="${css.profMeta}">${frEscape(member.handle)} · ${frEscape(member.location)} · Joined ${frEscape(member.joined)}</div></div><p class="${css.profBio}">${frEscape(member.bio)}</p><div class="${css.profStats}"><div class="${css.profStat}"><strong>${member.threadsCount}</strong><span>Threads</span></div><div class="${css.profStat}"><strong>${member.repliesCount}</strong><span>Replies</span></div><div class="${css.profStat}"><strong>${member.solutionsCount}</strong><span>Answers</span></div></div><button type="button" class="${css.profFilter}" data-filter-author="${frEscape(member.id)}">${filteringThis ? 'Show all authors' : `Filter threads by ${frEscape(member.name.split(' ')[0])}`}</button></div>`
  if (window.innerWidth <= CONTEXT_BP) {
    document.dispatchEvent(
      new CustomEvent('window:toggle-aside', { detail: { open: true } })
    )
  }
}

function frHideMemberProfile(els: FrElements, state: FrState): void {
  state.activeMemberId = null
  if (els.ctxTitle) {
    els.ctxTitle.textContent = 'Thread context'
  }
  if (els.ctxOverview) {
    els.ctxOverview.hidden = false
  }
  if (els.ctxProfile) {
    els.ctxProfile.hidden = true
  }
}

function frSyncHeaderStatus(els: FrElements, state: FrState): void {
  const thread = frGetActiveThread(state)
  const solved = Boolean(thread.solved)
  const isSaved = state.savedSet.has(thread.id)
  if (els.paneCrumb) {
    els.paneCrumb.textContent = `${frGetChannelLabel(state, thread.channel)} · ${thread.num}`
  }
  if (els.paneLiveTitle) {
    els.paneLiveTitle.textContent = thread.title
  }
  if (els.paneStatus) {
    els.paneStatus.textContent = solved
      ? 'Solved'
      : thread.kind === 'rfc'
        ? 'RFC · Review'
        : 'Open'
    els.paneStatus.dataset.solved = String(solved)
  }
  if (els.jumpSolBtn) {
    els.jumpSolBtn.hidden = !solved
  }
  if (els.bookmarkBtn) {
    els.bookmarkBtn.setAttribute('aria-pressed', String(isSaved))
  }
  if (els.toggleUnreadBtn) {
    els.toggleUnreadBtn.textContent = frIsThreadUnread(state, thread)
      ? 'Mark read'
      : 'Mark unread'
  }
}

function frRenderActiveThread(els: FrElements, state: FrState): void {
  const thread = frGetActiveThread(state)
  const opAuthor = state.payload.members[thread.authorId]
  if (!opAuthor) {
    return
  }
  const totalReplies = frCountReplies(thread.replies)
  const solution = frFindSolution(thread.replies)
  const solutionAuthor = solution
    ? state.payload.members[solution.authorId]
    : undefined

  frSyncHeaderStatus(els, state)

  if (els.threadEyebrow) {
    const pin = thread.pinned
      ? `<span class="${oPCss.eyebrowPin}">Pinned</span>`
      : ''
    els.threadEyebrow.innerHTML = `<span class="${css.kindBadge}" data-kind="${frEscape(thread.kind)}">${frGetKindSvg(thread.kind, 12)}${frEscape(frGetKindLabel(thread.kind))}</span><span >${frEscape(frGetChannelLabel(state, thread.channel))}</span><span >${frEscape(thread.num)}</span>${pin}`
  }
  if (els.threadTitle) {
    els.threadTitle.textContent = thread.title
  }
  if (els.metaReplies) {
    els.metaReplies.textContent = `${totalReplies} ${totalReplies === 1 ? 'reply' : 'replies'}`
  }
  if (els.metaViews) {
    els.metaViews.textContent = `${thread.views} views`
  }
  if (els.metaRead) {
    els.metaRead.textContent = `${thread.readTime} read`
  }
  if (els.metaUpdated) {
    els.metaUpdated.textContent = thread.updatedLabel
  }
  if (els.repliesLabel) {
    els.repliesLabel.textContent = `${totalReplies} ${totalReplies === 1 ? 'reply' : 'replies'}`
  }

  if (els.opEl) {
    const paras = thread.opParagraphs
      .map((p) => `<p>${frRenderInline(state, p)}</p>`)
      .join('')
    const fig = thread.figure
      ? `<figure class="${oPCss.figure}"><div class="${oPCss.figureFrame}"><img src="${frEscape(thread.figure.src)}" alt="${frEscape(thread.figure.alt)}" /><button type="button" class="${oPCss.altBadge}" data-action="open-alt" data-alt="${frEscape(thread.figure.alt)}" aria-label="Read image description">ALT</button></div><figcaption>${frEscape(thread.figure.caption)}</figcaption></figure>`
      : ''
    const code = thread.code ? frBuildCodeHtml(thread.code) : ''
    const reacts = frBuildReactionButtons(
      thread.reactions,
      'toggle-op-reaction'
    )
    const dot = opAuthor.online
      ? `<span class="${css.dotOnline}" aria-hidden="true"></span>`
      : ''
    els.opEl.innerHTML = `<div class="${css.nodeRow}" data-node-row="true"><div class="${css.nodeGutter}"><button type="button" class="${css.avBtn}" data-open-member="${frEscape(opAuthor.id)}" aria-label="View ${frEscape(opAuthor.name)}'s profile"><img src="${frEscape(opAuthor.avatar)}" alt="${frEscape(opAuthor.name)}" class="${css.avatar}" data-illus="${Boolean(opAuthor.illustrated)}" />${dot}</button></div><div class="${css.nodeBody}" data-node-body="true"><div class="${css.byline}"><button type="button" class="${css.authorName}" data-open-member="${frEscape(opAuthor.id)}" data-author-name="true">${frEscape(opAuthor.name)}</button><span class="${css.roleTag}">Author</span><span class="${css.handle}">${frEscape(opAuthor.handle)}</span><span class="${css.sep}">·</span><time class="${css.time}">${frEscape(thread.createdLabel)}</time></div><div class="${css.prose}">${paras}${fig}${code}</div><div class="${css.actions}" data-actions="true"><button type="button" class="${css.actVote}" data-action="vote-op" aria-pressed="${thread.upvoted ? 'true' : 'false'}"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 6 4 16h16L12 6Z"/></svg><span>${thread.votes}</span></button>${reacts}<button type="button" class="${css.actIcon}" data-action="open-react-picker" data-target-op="true" aria-label="Add reaction" title="Add reaction"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg></button><button type="button" class="${css.actPlain}" data-action="reply-top">Reply</button></div></div></div>`
  }

  if (els.pollMount) {
    els.pollMount.innerHTML = frBuildPollHtml(state, thread)
  }

  if (els.solSummary && els.solExcerpt && els.solLabel) {
    if (solution && solutionAuthor) {
      els.solSummary.hidden = false
      els.solLabel.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.3-5.3 5.3a1 1 0 0 1-1.4 0l-2.7-2.7a1 1 0 1 1 1.4-1.4l2 2 4.6-4.6a1 1 0 0 1 1.4 1.4Z"/></svg>Accepted answer · ${frEscape(solutionAuthor.name)}`
      els.solExcerpt.textContent = solution.paragraphs[0] ?? ''
    } else {
      els.solSummary.hidden = true
    }
  }

  if (els.repliesContainer) {
    let ordered = [...thread.replies]
    if (state.replySort === 'newest') {
      ordered.sort((a, b) => b.createdAt - a.createdAt)
    } else if (state.replySort === 'top') {
      ordered.sort((a, b) => b.votes - a.votes)
    } else {
      ordered.sort((a, b) => a.createdAt - b.createdAt)
    }
    els.repliesContainer.innerHTML = ordered
      .map((r) => frBuildReplyHtml(state, r, thread.authorId, false))
      .join('')
  }

  for (const chip of els.root.querySelectorAll<HTMLElement>(
    '[data-reply-sort]'
  )) {
    if (chip.dataset.replySort === state.replySort) {
      chip.dataset.active = 'true'
    } else {
      delete chip.dataset.active
    }
  }

  for (const codeEl of els.readingCol?.querySelectorAll('pre code') ?? []) {
    frHighlightCss(codeEl)
  }

  frRenderContextOverview(els, state)
  if (!state.activeMemberId) {
    frHideMemberProfile(els, state)
  }
  frUpdateScrollUI(els, state)
}

function frOpenThread(
  els: FrElements,
  state: FrState,
  id: string
): void {
  const exists = state.threads.some((t) => t.id === id)
  if (!exists) {
    return
  }
  if (state.activeInlineComposer) {
    state.activeInlineComposer.remove()
    state.activeInlineComposer = null
  }
  state.activeThreadId = id
  state.unreadMap[id] = false
  state.allCollapsed = false
  if (els.collapseAllBtn) {
    els.collapseAllBtn.textContent = 'Collapse all'
  }
  frHideMemberProfile(els, state)
  frCloseDrawers(els)
  frSavePersisted(state)
  frRenderQueue(els, state)

  if (els.readingCol) {
    els.readingCol.dataset.swapping = 'true'
  }
  window.setTimeout(() => {
    frRenderActiveThread(els, state)
    els.threadScroll?.scrollTo({
      top: 0,
      behavior: 'instant' as ScrollBehavior
    })
    if (els.paneBar) {
      els.paneBar.dataset.scrolled = 'false'
    }
    if (els.readingCol) {
      delete els.readingCol.dataset.swapping
    }
  }, SWAP_MS)
}

function frCloseDrawers(_els?: FrElements): void {
  document.dispatchEvent(new Event('window:close-drawers'))
}

function frClosePopovers(els: FrElements, state: FrState): void {
  if (els.reactPopover) {
    els.reactPopover.hidden = true
  }
  if (els.altPopover) {
    els.altPopover.hidden = true
  }
  state.pickerTarget = null
}

function frPopElement(el: HTMLElement): void {
  delete el.dataset.pop
  void el.offsetWidth
  el.dataset.pop = 'true'
  window.setTimeout(() => {
    delete el.dataset.pop
  }, POP_MS)
}

function frJumpToSolution(els: FrElements): void {
  const target = els.root.querySelector<HTMLElement>('#accepted-solution')
  if (!target) {
    frToast('No accepted answer yet')
    return
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'center' })
  target.dataset.flash = 'true'
  window.setTimeout(() => {
    delete target.dataset.flash
  }, FLASH_MS)
}

function frToggleReaction(
  list: FrReaction[],
  emoji: string
): void {
  const existing = list.find((r) => r.emoji === emoji)
  if (existing) {
    if (existing.active) {
      existing.active = false
      existing.count = Math.max(0, existing.count - 1)
    } else {
      existing.active = true
      existing.count += 1
    }
    if (existing.count === 0) {
      const idx = list.indexOf(existing)
      if (idx >= 0) {
        list.splice(idx, 1)
      }
    }
  } else {
    list.push({ emoji, count: 1, active: true })
  }
}

function frSetComposerMode(
  els: FrElements,
  state: FrState,
  mode: 'write' | 'preview'
): void {
  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-comp-mode]'
  )) {
    if (btn.dataset.compMode === mode) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }
  if (!els.replyInput || !els.replyPreview) {
    return
  }
  if (mode === 'preview') {
    const raw = state.quoteDraft
      ? `> **${state.quoteDraft.handle}:** ${state.quoteDraft.text}\n\n${els.replyInput.value}`
      : els.replyInput.value
    els.replyPreview.innerHTML = frRenderMarkdown(state, raw)
    els.replyPreview.hidden = false
    els.replyInput.hidden = true
  } else {
    els.replyPreview.hidden = true
    els.replyInput.hidden = false
  }
}

function frSetQuote(
  els: FrElements,
  state: FrState,
  quote: { author: string; handle: string; text: string } | null
): void {
  state.quoteDraft = quote
  if (!els.quoteBanner || !els.quoteLabel) {
    return
  }
  if (!quote) {
    els.quoteBanner.hidden = true
    return
  }
  els.quoteBanner.hidden = false
  els.quoteLabel.textContent = `Quoting ${quote.author} (${quote.handle}): "${quote.text.slice(0, 80)}${quote.text.length > 80 ? '…' : ''}"`
}

function frPostTopReply(els: FrElements, state: FrState): void {
  if (!els.replyInput) {
    return
  }
  const raw = els.replyInput.value.trim()
  if (!raw && !state.quoteDraft) {
    frToast('Write a reply first')
    els.replyInput.focus()
    return
  }
  const thread = frGetActiveThread(state)
  const paragraphs: string[] = []
  if (state.quoteDraft) {
    paragraphs.push(`> **${state.quoteDraft.handle}:** ${state.quoteDraft.text}`)
  }
  for (const line of raw.split(FR_LINE_RE)) {
    const trimmed = line.trim()
    if (trimmed) {
      paragraphs.push(trimmed)
    }
  }
  const reply: FrReply = {
    id: `r-user-${state.replySeq}`,
    authorId: state.payload.currentUserId,
    time: 'Just now',
    createdAt: Date.now() / 1000,
    votes: 1,
    upvoted: true,
    paragraphs,
    reactions: [],
    isOwn: true
  }
  state.replySeq += 1
  thread.replies.push(reply)
  thread.updatedLabel = 'Updated just now'
  thread.time = 'now'
  const replyList = (state.addedReplies[thread.id] ??= [])
  replyList.push({ parentId: null, reply })
  els.replyInput.value = ''
  frSetQuote(els, state, null)
  frSetComposerMode(els, state, 'write')
  frHideAc(els, state)
  frSavePersisted(state)
  frRenderQueue(els, state)
  frRenderActiveThread(els, state)
  const el = els.root.querySelector(`[data-reply-id="${reply.id}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  frToast('Reply posted')
}

function frOpenInlineReply(
  els: FrElements,
  state: FrState,
  parentId: string
): void {
  if (state.activeInlineComposer) {
    state.activeInlineComposer.remove()
    state.activeInlineComposer = null
  }
  const node = els.root.querySelector<HTMLElement>(
    `[data-node="true"][data-reply-id="${parentId}"]`
  )
  const body = node?.querySelector(
    ':scope > [data-node-row="true"] > [data-node-body="true"]'
  )
  if (!node || !body) {
    return
  }
  const authorName =
    body.querySelector('[data-author-name="true"]')?.textContent || 'reply'
  const box = document.createElement('div')
  box.className = composerCss.inlineComposer
  box.dataset.parentId = parentId
  box.innerHTML = `<textarea placeholder="Reply to ${frEscape(authorName)}…" aria-label="Inline reply"></textarea><div class="${composerCss.icFoot}"><span class="${composerCss.icHint}">Ctrl/Cmd + Enter · Esc</span><div class="${css.icBtns}"><button type="button" class="${css.icCancel}">Cancel</button><button type="button" class="${css.submitBtn}">Reply</button></div></div>`
  const actions = body.querySelector(':scope > [data-actions="true"]')
  if (actions) {
    actions.after(box)
  } else {
    body.appendChild(box)
  }
  state.activeInlineComposer = box
  const ta = box.querySelector('textarea')
  ta?.focus()
}

function frSubmitInlineReply(
  els: FrElements,
  state: FrState,
  parentId: string,
  ta: HTMLTextAreaElement
): void {
  const raw = ta.value.trim()
  if (!raw) {
    ta.focus()
    return
  }
  const thread = frGetActiveThread(state)
  const parent = frFindReply(thread.replies, parentId)
  if (!parent) {
    return
  }
  const reply: FrReply = {
    id: `r-user-${state.replySeq}`,
    authorId: state.payload.currentUserId,
    time: 'Just now',
    createdAt: Date.now() / 1000,
    votes: 1,
    upvoted: true,
    paragraphs: raw.split(FR_LINE_RE).map((l) => l.trim()).filter(Boolean),
    reactions: [],
    isOwn: true
  }
  state.replySeq += 1
  parent.children = [...(parent.children ?? []), reply]
  thread.updatedLabel = 'Updated just now'
  thread.time = 'now'
  const replyList = (state.addedReplies[thread.id] ??= [])
  replyList.push({ parentId, reply })
  if (state.activeInlineComposer) {
    state.activeInlineComposer.remove()
    state.activeInlineComposer = null
  }
  frSavePersisted(state)
  frRenderQueue(els, state)
  frRenderActiveThread(els, state)
  const el = els.root.querySelector(`[data-reply-id="${reply.id}"]`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  frToast('Nested reply posted')
}

function frHideAc(els: FrElements, state: FrState): void {
  state.acMatches = []
  state.acRange = null
  if (els.replyAc) {
    els.replyAc.hidden = true
  }
}

function frUpdateAc(els: FrElements, state: FrState): void {
  if (!els.replyInput || !els.replyAc) {
    return
  }
  const pos = els.replyInput.selectionStart ?? els.replyInput.value.length
  const before = els.replyInput.value.slice(0, pos)
  const match = FR_AC_TRIGGER_RE.exec(before)
  if (!match) {
    frHideAc(els, state)
    return
  }
  const sigil = match[1]
  const needle = match[2].toLowerCase()
  const matches: { insert: string; label: string; sub: string }[] = []

  if (sigil === '@') {
    for (const member of Object.values(state.payload.members)) {
      if (
        !needle ||
        member.name.toLowerCase().includes(needle) ||
        member.handle.toLowerCase().includes(needle)
      ) {
        matches.push({
          insert: `${member.handle} `,
          label: member.name,
          sub: member.handle
        })
      }
    }
  } else {
    for (const thread of state.threads) {
      if (
        !needle ||
        thread.num.includes(needle) ||
        thread.title.toLowerCase().includes(needle)
      ) {
        matches.push({
          insert: `${thread.num} `,
          label: thread.num,
          sub: thread.title
        })
      }
    }
  }

  if (!matches.length) {
    frHideAc(els, state)
    return
  }

  state.acMatches = matches.slice(0, 5)
  state.acIndex = 0
  state.acRange = { start: pos - match[2].length - 1, end: pos }
  els.replyAc.hidden = false
  els.replyAc.innerHTML = state.acMatches
    .map(
      (item, idx) =>
        `<button type="button" class="${css.acItem}" data-active="${idx === state.acIndex}" data-ac-idx="${idx}"><span>${frEscape(item.label)}</span><span class="${css.acSub}">${frEscape(item.sub)}</span></button>`
    )
    .join('')
}

function frApplyAc(els: FrElements, state: FrState, idx: number): void {
  const pick = state.acMatches[idx]
  if (!pick || !state.acRange || !els.replyInput) {
    return
  }
  const val = els.replyInput.value
  const nextVal =
    val.slice(0, state.acRange.start) +
    pick.insert +
    val.slice(state.acRange.end)
  const cursor = state.acRange.start + pick.insert.length
  els.replyInput.value = nextVal
  els.replyInput.focus()
  els.replyInput.setSelectionRange(cursor, cursor)
  frHideAc(els, state)
}

function frApplyMdTool(
  els: FrElements,
  wrap?: string,
  prefix?: string
): void {
  const ta = els.replyInput
  if (!ta) {
    return
  }
  const start = ta.selectionStart ?? ta.value.length
  const end = ta.selectionEnd ?? start
  const sel = ta.value.slice(start, end)
  if (wrap) {
    const inner = sel || 'text'
    ta.value =
      ta.value.slice(0, start) +
      wrap +
      inner +
      wrap +
      ta.value.slice(end)
    ta.focus()
    ta.setSelectionRange(
      start + wrap.length,
      start + wrap.length + inner.length
    )
  } else if (prefix) {
    const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1
    ta.value =
      ta.value.slice(0, lineStart) + prefix + ta.value.slice(lineStart)
    ta.focus()
    ta.setSelectionRange(start + prefix.length, end + prefix.length)
  }
}

function frOpenNewThread(els: FrElements): void {
  if (!els.ntModal || !els.ntTitle || !els.ntBody) {
    return
  }
  if (els.palette) {
    els.palette.hidden = true
  }
  els.ntModal.hidden = false
  els.ntTitle.value = ''
  els.ntBody.value = ''
  if (els.ntCodeFields) {
    els.ntCodeFields.hidden = true
  }
  if (els.ntCodeFile) {
    els.ntCodeFile.value = ''
  }
  if (els.ntCodeBody) {
    els.ntCodeBody.value = ''
  }
  els.ntTitle.focus()
}

function frBuildCommands(
  els: FrElements,
  state: FrState
): { label: string; meta: string; run: () => void }[] {
  const threads = state.threads.map((t) => ({
    label: t.title,
    meta: `${frGetChannelLabel(state, t.channel)} · ${t.num}`,
    run: () => frOpenThread(els, state, t.id)
  }))
  return [
    ...threads,
    {
      label: 'New thread',
      meta: 'N',
      run: () => frOpenNewThread(els)
    },
    {
      label:
        document.getElementById('window')?.dataset.zen === 'true'
          ? 'Exit focus mode'
          : 'Focus mode',
      meta: 'F',
      run: () => {
        const next = document.getElementById('window')?.dataset.zen !== 'true'
        document.dispatchEvent(
          new CustomEvent('window:toggle-zen', { detail: { zen: next } })
        )
        frToast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
      }
    },
    {
      label: 'Jump to accepted answer',
      meta: 'H',
      run: () => frJumpToSolution(els)
    },
    {
      label: 'Play / Pause audio',
      meta: 'Space',
      run: () => document.dispatchEvent(new CustomEvent('player:toggle'))
    },
    {
      label: 'Appearance & themes',
      meta: 'T',
      run: () => {
        const panel = document.getElementById('tp-panel')
        if (panel && typeof panel.togglePopover === 'function') {
          panel.togglePopover()
        }
      }
    }
  ]
}

function frGetFilteredPaletteCommands(els: FrElements, state: FrState) {
  const query = els.palInput?.value.trim().toLowerCase() ?? ''
  return frBuildCommands(els, state).filter(
    (c) =>
      !query ||
      c.label.toLowerCase().includes(query) ||
      c.meta.toLowerCase().includes(query)
  )
}

function frRenderPalette(els: FrElements, state: FrState): void {
  if (!els.palList || !els.palInput) {
    return
  }
  const cmds = frGetFilteredPaletteCommands(els, state)
  state.palIdx = Math.min(state.palIdx, Math.max(0, cmds.length - 1))
  els.palList.innerHTML = cmds
    .map(
      (cmd, idx) =>
        `<button type="button" class="${css.palItem}" data-pal-idx="${idx}" ${idx === state.palIdx ? 'data-selected="true"' : ''}><span>${frEscape(cmd.label)}</span><span>${frEscape(cmd.meta)}</span></button>`
    )
    .join('')
}

function frStepThread(els: FrElements, state: FrState, delta: number): void {
  const rows = Array.from(
    els.root.querySelectorAll<HTMLElement>('[data-thread-id]')
  )
  if (!rows.length) {
    return
  }
  const idx = rows.findIndex(
    (r) => r.dataset.threadId === state.activeThreadId
  )
  const next = rows[(idx + delta + rows.length) % rows.length]
  if (next?.dataset.threadId) {
    frOpenThread(els, state, next.dataset.threadId)
  }
}

function frIsTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  )
}

function frHydrateState(payload: FrPayload): FrState {
  const saved = frLoadPersisted()
  const threads: FrThread[] = JSON.parse(JSON.stringify(payload.threads))
  const extraThreads: FrThread[] = Array.isArray(saved.extraThreads)
    ? saved.extraThreads
    : []
  for (const extra of [...extraThreads].reverse()) {
    if (!threads.some((t) => t.id === extra.id)) {
      threads.unshift(JSON.parse(JSON.stringify(extra)))
    }
  }
  const addedReplies = saved.addedReplies ?? {}
  for (const thread of threads) {
    const extras = addedReplies[thread.id] ?? []
    for (const entry of extras) {
      if (entry.parentId) {
        const parent = frFindReply(thread.replies, entry.parentId)
        if (parent) {
          parent.children = [...(parent.children ?? []), entry.reply]
        }
      } else {
        thread.replies.push(entry.reply)
      }
    }
    const solOverride = saved.solutionMap?.[thread.id]
    if (solOverride !== undefined) {
      frClearSolution(thread.replies)
      if (solOverride) {
        const target = frFindReply(thread.replies, solOverride)
        if (target) {
          target.isSolution = true
          thread.solved = true
        }
      } else {
        thread.solved = false
      }
    }
  }
  const defaultSaved = threads.filter((t) => t.saved).map((t) => t.id)
  const activeThreadId =
    saved.activeThreadId && threads.some((t) => t.id === saved.activeThreadId)
      ? saved.activeThreadId
      : threads[0].id
  return {
    payload,
    threads,
    activeThreadId,
    channelFilter: 'all',
    statusFilter: 'all',
    searchTerm: '',
    authorFilter: null,
    tagFilter: null,
    queueSort: 'active',
    replySort: 'oldest',
    allCollapsed: false,
    savedSet: new Set(saved.savedIds ?? defaultSaved),
    pollVotes: saved.pollVotes ?? {},
    unreadMap: saved.unreadMap ?? {},
    solutionMap: saved.solutionMap ?? {},
    addedReplies,
    extraThreads,
    activeMemberId: null,
    activeInlineComposer: null,
    quoteDraft: null,
    pickerTarget: null,
    palIdx: 0,
    acMatches: [],
    acIndex: 0,
    acRange: null,
    threadSeq: 1497 + extraThreads.length,
    replySeq: Date.now() % 100000,
    maxScroll: 1,
    scrollRaf: 0
  }
}

function frHandleRootClick(
  els: FrElements,
  state: FrState,
  event: Event
): void {
  const target = event.target
  if (!(target instanceof HTMLElement)) {
    return
  }

  if (
    els.reactPopover &&
    !els.reactPopover.hidden &&
    !target.closest('#fr-react-popover') &&
    !target.closest('[data-action="open-react-picker"]')
  ) {
    els.reactPopover.hidden = true
  }
  if (
    els.altPopover &&
    !els.altPopover.hidden &&
    !target.closest('#fr-alt-popover') &&
    !target.closest('[data-action="open-alt"]')
  ) {
    els.altPopover.hidden = true
  }

  const pickEmoji = target.closest<HTMLElement>('[data-pick-emoji]')
  if (pickEmoji && state.pickerTarget) {
    const emoji = pickEmoji.dataset.pickEmoji || ''
    const thread = frGetActiveThread(state)
    if (state.pickerTarget.op) {
      frToggleReaction(thread.reactions, emoji)
    } else if (state.pickerTarget.replyId) {
      const reply = frFindReply(thread.replies, state.pickerTarget.replyId)
      if (reply) {
        reply.reactions ??= []
        frToggleReaction(reply.reactions, emoji)
      }
    }
    if (els.reactPopover) {
      els.reactPopover.hidden = true
    }
    state.pickerTarget = null
    frRenderActiveThread(els, state)
    return
  }

  const openPicker = target.closest<HTMLElement>(
    '[data-action="open-react-picker"]'
  )
  if (openPicker && els.reactPopover) {
    state.pickerTarget = {
      op: openPicker.dataset.targetOp === 'true',
      replyId: openPicker.dataset.replyId || null
    }
    const rect = openPicker.getBoundingClientRect()
    els.reactPopover.hidden = false
    const popW = 224
    els.reactPopover.style.left = `${Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left))}px`
    els.reactPopover.style.top = `${Math.max(12, rect.top - 48)}px`
    return
  }

  const openAlt = target.closest<HTMLElement>('[data-action="open-alt"]')
  if (openAlt && els.altPopover && els.altText) {
    const rect = openAlt.getBoundingClientRect()
    els.altText.textContent = openAlt.dataset.alt || ''
    els.altPopover.hidden = false
    els.altPopover.style.left = `${Math.max(12, Math.min(window.innerWidth - 312, rect.left))}px`
    els.altPopover.style.top = `${Math.max(12, rect.top - 104)}px`
    return
  }

  const queueRow = target.closest<HTMLElement>('[data-thread-id]')
  if (queueRow?.dataset.threadId && !(queueRow instanceof HTMLAnchorElement)) {
    frOpenThread(els, state, queueRow.dataset.threadId)
    return
  }

  const openThreadBtn = target.closest<HTMLElement>('[data-open-thread]')
  if (
    openThreadBtn?.dataset.openThread &&
    !(openThreadBtn instanceof HTMLAnchorElement)
  ) {
    frOpenThread(els, state, openThreadBtn.dataset.openThread)
    return
  }

  const openMemberBtn = target.closest<HTMLElement>('[data-open-member]')
  if (openMemberBtn?.dataset.openMember) {
    if (openMemberBtn instanceof HTMLAnchorElement) {
      return
    }
    frShowMemberProfile(els, state, openMemberBtn.dataset.openMember)
    return
  }

  const filterAuthorBtn = target.closest<HTMLElement>('[data-filter-author]')
  if (filterAuthorBtn?.dataset.filterAuthor) {
    if (filterAuthorBtn instanceof HTMLAnchorElement) {
      return
    }
    const mid = filterAuthorBtn.dataset.filterAuthor
    state.authorFilter = state.authorFilter === mid ? null : mid
    frRenderQueue(els, state)
    frShowMemberProfile(els, state, mid)
    return
  }

  const filterTagBtn = target.closest<HTMLElement>('[data-filter-tag]')
  if (
    filterTagBtn?.dataset.filterTag &&
    !(filterTagBtn instanceof HTMLAnchorElement)
  ) {
    const tag = filterTagBtn.dataset.filterTag
    state.tagFilter = state.tagFilter === tag ? null : tag
    frRenderQueue(els, state)
    if (window.innerWidth <= LIST_BP) {
      document.dispatchEvent(
        new CustomEvent('window:toggle-sidebar', { detail: { open: true } })
      )
    }
    frToast(state.tagFilter ? `Filtered by #${tag}` : 'Tag filter cleared')
    return
  }

  const jumpAnchor = target.closest<HTMLElement>('[data-jump-anchor]')
  if (jumpAnchor?.dataset.jumpAnchor) {
    const el = els.root.querySelector(`#${jumpAnchor.dataset.jumpAnchor}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    frCloseDrawers(els)
    return
  }

  const backCtx = target.closest('[data-action="back-to-context"]')
  if (backCtx) {
    if (backCtx instanceof HTMLAnchorElement) {
      return
    }
    frHideMemberProfile(els, state)
    return
  }

  if (target.closest('[data-action="jump-solution"]')) {
    frJumpToSolution(els)
    return
  }

  const toggleCollapse = target.closest<HTMLElement>(
    '[data-action="toggle-collapse"]'
  )
  if (toggleCollapse) {
    const isRail =
      toggleCollapse.dataset.elbow === 'true' ||
      toggleCollapse.dataset.trunk === 'true'
    const node = isRail
      ? toggleCollapse
          .closest('[data-children="true"]')
          ?.closest<HTMLElement>('[data-node="true"]')
      : toggleCollapse.closest<HTMLElement>('[data-node="true"]')
    if (node) {
      node.dataset.collapsed = String(node.dataset.collapsed !== 'true')
    }
    return
  }

  const pollOpt = target.closest<HTMLElement>('[data-action="vote-poll"]')
  if (pollOpt?.dataset.optionId) {
    const thread = frGetActiveThread(state)
    state.pollVotes[thread.id] = pollOpt.dataset.optionId
    frSavePersisted(state)
    if (els.pollMount) {
      els.pollMount.innerHTML = frBuildPollHtml(state, thread)
    }
    frToast('Vote recorded')
    return
  }

  const voteOp = target.closest<HTMLElement>('[data-action="vote-op"]')
  if (voteOp) {
    const thread = frGetActiveThread(state)
    thread.upvoted = !thread.upvoted
    thread.votes += thread.upvoted ? 1 : -1
    voteOp.setAttribute('aria-pressed', String(thread.upvoted))
    const span = voteOp.querySelector('span')
    if (span) {
      span.textContent = String(thread.votes)
    }
    frPopElement(voteOp)
    frRenderQueue(els, state)
    return
  }

  const voteReply = target.closest<HTMLElement>('[data-action="vote-reply"]')
  if (voteReply?.dataset.replyId) {
    const thread = frGetActiveThread(state)
    const reply = frFindReply(thread.replies, voteReply.dataset.replyId)
    if (reply) {
      reply.upvoted = !reply.upvoted
      reply.votes += reply.upvoted ? 1 : -1
      voteReply.setAttribute('aria-pressed', String(reply.upvoted))
      const span = voteReply.querySelector('span')
      if (span) {
        span.textContent = String(reply.votes)
      }
      frPopElement(voteReply)
    }
    return
  }

  const opReact = target.closest<HTMLElement>(
    '[data-action="toggle-op-reaction"]'
  )
  if (opReact?.dataset.emoji) {
    const thread = frGetActiveThread(state)
    frToggleReaction(thread.reactions, opReact.dataset.emoji)
    frRenderActiveThread(els, state)
    return
  }

  const repReact = target.closest<HTMLElement>(
    '[data-action="toggle-reaction"]'
  )
  if (repReact?.dataset.replyId && repReact.dataset.emoji) {
    const thread = frGetActiveThread(state)
    const reply = frFindReply(thread.replies, repReact.dataset.replyId)
    if (reply) {
      reply.reactions ??= []
      frToggleReaction(reply.reactions, repReact.dataset.emoji)
      frRenderActiveThread(els, state)
    }
    return
  }

  const markSol = target.closest<HTMLElement>('[data-action="mark-solution"]')
  if (markSol?.dataset.replyId) {
    const thread = frGetActiveThread(state)
    const reply = frFindReply(thread.replies, markSol.dataset.replyId)
    if (reply) {
      const next = !reply.isSolution
      frClearSolution(thread.replies)
      reply.isSolution = next
      thread.solved = next
      state.solutionMap[thread.id] = next ? reply.id : null
      frSavePersisted(state)
      frRenderQueue(els, state)
      frRenderActiveThread(els, state)
      frToast(next ? 'Marked as accepted answer' : 'Accepted answer cleared')
    }
    return
  }

  const inlineBtn = target.closest<HTMLElement>('[data-action="inline-reply"]')
  if (inlineBtn?.dataset.replyId) {
    frOpenInlineReply(els, state, inlineBtn.dataset.replyId)
    return
  }

  const quoteBtn = target.closest<HTMLElement>('[data-action="quote-reply"]')
  if (quoteBtn?.dataset.replyId && els.replyInput) {
    const thread = frGetActiveThread(state)
    const reply = frFindReply(thread.replies, quoteBtn.dataset.replyId)
    const author = reply ? state.payload.members[reply.authorId] : undefined
    if (reply && author) {
      frSetQuote(els, state, {
        author: author.name,
        handle: author.handle,
        text: reply.paragraphs[0] ?? ''
      })
      frSetComposerMode(els, state, 'write')
      els.replyInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
      els.replyInput.focus()
    }
    return
  }

  if (target.closest('[data-action="reply-top"]') && els.replyInput) {
    frSetComposerMode(els, state, 'write')
    els.replyInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
    els.replyInput.focus()
    return
  }

  const copyBtn = target.closest<HTMLElement>('[data-action="copy-code"]')
  if (copyBtn) {
    const code =
      copyBtn.closest('[data-code-wrap="true"]')?.querySelector('code')?.textContent || ''
    void navigator.clipboard.writeText(code).catch(() => undefined)
    copyBtn.textContent = 'Copied'
    window.setTimeout(() => {
      copyBtn.textContent = 'Copy'
    }, COPY_RESET_MS)
    return
  }

  const acItem = target.closest<HTMLElement>('[data-ac-idx]')
  if (acItem?.dataset.acIdx) {
    frApplyAc(els, state, Number(acItem.dataset.acIdx))
  }
}

export function setupForum(event: Event): (() => void) | void {
  const root = event.target as ForumRoot
  const payloadEl = root.querySelector<HTMLElement>('#forum-payload')
  if (!payloadEl?.dataset.json) {
    return
  }
  let payload: FrPayload
  try {
    payload = JSON.parse(payloadEl.dataset.json) as FrPayload
  } catch {
    return
  }

  const controller = new AbortController()
  const { signal } = controller

  const els = frGetElements(root)
  const state = frHydrateState(payload)
  const routeThreadId = root.dataset.threadId
  const isRouteThread = root.dataset.routeThread === 'true'
  if (routeThreadId && state.threads.some((t) => t.id === routeThreadId)) {
    state.activeThreadId = routeThreadId
  }
  if (root.dataset.channel) {
    state.channelFilter = root.dataset.channel
  }
  if (root.dataset.status) {
    state.statusFilter = root.dataset.status
  }
  if (
    root.dataset.sort === 'active' ||
    root.dataset.sort === 'top' ||
    root.dataset.sort === 'new'
  ) {
    state.queueSort = root.dataset.sort
  }
  state.tagFilter = root.dataset.tag || null
  state.authorFilter = root.dataset.author || null
  if (els.filterInput?.value) {
    state.searchTerm = els.filterInput.value
  }
  const rt: ForumRuntime = { root, els, state }
  root.__forumRt = rt

  if (els.threadHead && els.threadScroll && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (els.paneBar) {
          els.paneBar.dataset.scrolled = entry.isIntersecting ? 'false' : 'true'
        }
      },
      { root: els.threadScroll, threshold: 0.1 }
    )
    io.observe(els.threadHead)
    signal.addEventListener('abort', () => io.disconnect())
  }

  document.addEventListener(
    'rail:search',
    () => {
      if (!root.isConnected || !els.palette || !els.palInput) {
        return
      }
      if (els.palette.hidden) {
        els.palette.hidden = false
        els.palInput.value = ''
        state.palIdx = 0
        frRenderPalette(els, state)
        els.palInput.focus()
      } else {
        els.palette.hidden = true
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      if (!root.isConnected) {
        return
      }
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        if (els.palette && els.palInput) {
          const open = els.palette.hidden
          els.palette.hidden = !open
          if (open) {
            els.palInput.value = ''
            state.palIdx = 0
            frRenderPalette(els, state)
            els.palInput.focus()
          }
        }
        return
      }
      if (event.key === 'Escape') {
        if (els.palette && !els.palette.hidden) {
          els.palette.hidden = true
          return
        }
        if (els.ntModal && !els.ntModal.hidden) {
          els.ntModal.hidden = true
          return
        }
        if (
          (els.reactPopover && !els.reactPopover.hidden) ||
          (els.altPopover && !els.altPopover.hidden)
        ) {
          frClosePopovers(els, state)
          return
        }
        const winEl = document.getElementById('window')
        if (winEl?.dataset.zen === 'true') {
          document.dispatchEvent(
            new CustomEvent('window:toggle-zen', { detail: { zen: false } })
          )
        }
        return
      }
      if (
        frIsTyping(event.target) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (els.palette && !els.palette.hidden) ||
        (els.ntModal && !els.ntModal.hidden)
      ) {
        return
      }
      const key = event.key.toLowerCase()
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        frStepThread(els, state, 1)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        frStepThread(els, state, -1)
      } else if (key === 'f') {
        event.preventDefault()
        const next = document.getElementById('window')?.dataset.zen !== 'true'
        document.dispatchEvent(
          new CustomEvent('window:toggle-zen', { detail: { zen: next } })
        )
        frToast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
      } else if (key === 'n') {
        event.preventDefault()
        frOpenNewThread(els)
      } else if (key === 'h') {
        frJumpToSolution(els)
      } else if (key === 'c' && els.replyInput) {
        event.preventDefault()
        els.replyInput.scrollIntoView({ behavior: 'smooth', block: 'center' })
        els.replyInput.focus()
      }
    },
    { signal }
  )

  window.addEventListener('resize', () => frMoveTabGlider(els), {
    passive: true,
    signal
  })

  let hasStoredForumState = false
  try {
    hasStoredForumState = Boolean(
      localStorage.getItem(FORUM_STORE_KEY)
    )
  } catch {
    // WHY: localStorage may be inaccessible in restricted browsing modes.
  }

  const ssrThreadId = routeThreadId || payload.threads[0]?.id
  const hasFilterQuery =
    state.channelFilter !== 'all' ||
    state.statusFilter !== 'all' ||
    state.queueSort !== 'active' ||
    Boolean(state.tagFilter) ||
    Boolean(state.authorFilter) ||
    Boolean(state.searchTerm)
  const needsForumSync =
    !isRouteThread &&
    !hasFilterQuery &&
    (hasStoredForumState || state.activeThreadId !== ssrThreadId)

  if (needsForumSync) {
    frRenderQueue(els, state)
    frRenderActiveThread(els, state)
  }

  const gliderRaf = requestAnimationFrame(() => frMoveTabGlider(els))

  return () => {
    controller.abort()
    cancelAnimationFrame(gliderRaf)
    if (state.scrollRaf) {
      cancelAnimationFrame(state.scrollRaf)
      state.scrollRaf = 0
    }
    if (root.__forumRt === rt) {
      delete root.__forumRt
    }
  }
}

export function handleClick(event: Event): void {
  const rt = getForumRt()
  if (!rt) {
    return
  }
  const { root, els, state } = rt
  const target = event.target
  if (!(target instanceof HTMLElement)) {
    return
  }

  frHandleRootClick(els, state, event)

  const palBtn = target.closest<HTMLElement>(`.${css.palItem}`)
  if (palBtn) {
    const idx = Number(palBtn.dataset.palIdx)
    const cmds = frGetFilteredPaletteCommands(els, state)
    if (els.palette) {
      els.palette.hidden = true
    }
    cmds[idx]?.run()
    return
  }

  const inlineBox = target.closest<HTMLElement>(`.${composerCss.inlineComposer}`)
  if (inlineBox) {
    if (target.closest(`.${css.icCancel}`)) {
      inlineBox.remove()
      state.activeInlineComposer = null
      return
    }
    if (target.closest(`.${css.submitBtn}`)) {
      const parentId = inlineBox.dataset.parentId
      const ta = inlineBox.querySelector('textarea')
      if (parentId && ta) {
        frSubmitInlineReply(els, state, parentId, ta)
      }
      return
    }
  }

  const chBtn = target.closest<HTMLElement>('[data-channel-filter]')
  if (chBtn && !(chBtn instanceof HTMLAnchorElement)) {
    state.channelFilter = chBtn.dataset.channelFilter || 'all'
    state.authorFilter = null
    state.tagFilter = null
    frRenderQueue(els, state)
    return
  }

  const stBtn = target.closest<HTMLElement>('[data-list-filter]')
  if (stBtn && !(stBtn instanceof HTMLAnchorElement)) {
    state.statusFilter = stBtn.dataset.listFilter || 'all'
    frRenderQueue(els, state)
    return
  }

  const sortBtn = target.closest<HTMLElement>('#fr-queue-sort')
  if (sortBtn && !(sortBtn instanceof HTMLAnchorElement)) {
    state.queueSort =
      state.queueSort === 'active'
        ? 'top'
        : state.queueSort === 'top'
          ? 'new'
          : 'active'
    frRenderQueue(els, state)
    return
  }

  const resetBtn = target.closest<HTMLElement>('#fr-reset-filters')
  if (resetBtn && !(resetBtn instanceof HTMLAnchorElement)) {
    state.channelFilter = 'all'
    state.statusFilter = 'all'
    state.searchTerm = ''
    state.authorFilter = null
    state.tagFilter = null
    if (els.filterInput) {
      els.filterInput.value = ''
    }
    frRenderQueue(els, state)
    return
  }

  if (target.closest('#fr-jump-solution')) {
    frJumpToSolution(els)
    return
  }

  if (target.closest('#fr-bookmark-btn')) {
    const thread = frGetActiveThread(state)
    if (state.savedSet.has(thread.id)) {
      state.savedSet.delete(thread.id)
      frToast('Removed from Saved')
    } else {
      state.savedSet.add(thread.id)
      frToast('Saved thread')
    }
    frSavePersisted(state)
    frSyncHeaderStatus(els, state)
    frRenderQueue(els, state)
    return
  }

  if (target.closest('#fr-watch-btn')) {
    if (!els.watchBtn) {
      return
    }
    const next = els.watchBtn.getAttribute('aria-pressed') !== 'true'
    els.watchBtn.setAttribute('aria-pressed', String(next))
    frToast(next ? 'Watching thread' : 'Stopped watching')
    return
  }

  if (target.closest('#fr-copy-link')) {
    void navigator.clipboard
      .writeText(`${location.origin}${location.pathname}#${state.activeThreadId}`)
      .catch(() => undefined)
    frToast('Thread link copied')
    return
  }

  if (target.closest('#fr-toggle-unread')) {
    const thread = frGetActiveThread(state)
    const next = !frIsThreadUnread(state, thread)
    state.unreadMap[thread.id] = next
    frSavePersisted(state)
    frSyncHeaderStatus(els, state)
    frRenderQueue(els, state)
    frToast(next ? 'Marked as unread' : 'Marked as read')
    return
  }

  if (target.closest('#fr-collapse-all')) {
    state.allCollapsed = !state.allCollapsed
    for (const node of els.repliesContainer?.querySelectorAll<HTMLElement>(
      '[data-node="true"][data-has-children="true"]'
    ) ?? []) {
      node.dataset.collapsed = String(state.allCollapsed)
    }
    if (els.collapseAllBtn) {
      els.collapseAllBtn.textContent = state.allCollapsed
        ? 'Expand all'
        : 'Collapse all'
    }
    return
  }

  const replySortChip = target.closest<HTMLElement>('[data-reply-sort]')
  if (replySortChip) {
    const next = replySortChip.dataset.replySort
    if (next === 'oldest' || next === 'newest' || next === 'top') {
      state.replySort = next
      frRenderActiveThread(els, state)
    }
    return
  }

  const compModeBtn = target.closest<HTMLElement>('[data-comp-mode]')
  if (compModeBtn) {
    frSetComposerMode(
      els,
      state,
      compModeBtn.dataset.compMode === 'preview' ? 'preview' : 'write'
    )
    return
  }

  const mdWrapBtn = target.closest<HTMLElement>('[data-md-wrap]')
  if (mdWrapBtn) {
    frApplyMdTool(els, mdWrapBtn.dataset.mdWrap)
    return
  }

  const mdPrefixBtn = target.closest<HTMLElement>('[data-md-prefix]')
  if (mdPrefixBtn) {
    frApplyMdTool(els, undefined, mdPrefixBtn.dataset.mdPrefix)
    return
  }

  if (target.closest('#fr-quote-dismiss')) {
    frSetQuote(els, state, null)
    return
  }

  if (target.closest('#fr-post-reply')) {
    frPostTopReply(els, state)
    return
  }

  if (target.closest('#fr-alt-close')) {
    if (els.altPopover) {
      els.altPopover.hidden = true
    }
    return
  }

  if (target.closest('[data-action="new-thread"]')) {
    frOpenNewThread(els)
    return
  }

  if (
    target.closest('[data-action="close-new-thread"]') ||
    (target === els.ntModal && els.ntModal)
  ) {
    if (els.ntModal) {
      els.ntModal.hidden = true
    }
    return
  }

  if (target.closest('#fr-nt-add-code')) {
    if (els.ntCodeFields) {
      els.ntCodeFields.hidden = !els.ntCodeFields.hidden
    }
    return
  }

  if (target === els.palette && els.palette) {
    els.palette.hidden = true
  }
}

export function handleInput(event: Event): void {
  const rt = getForumRt()
  if (!rt) {
    return
  }
  const { els, state } = rt
  const target = event.target

  if (target === els.filterInput) {
    state.searchTerm = els.filterInput?.value || ''
    frRenderQueue(els, state)
  } else if (target === els.replyInput) {
    frUpdateAc(els, state)
  } else if (target === els.palInput) {
    state.palIdx = 0
    frRenderPalette(els, state)
  }
}

export function handleKeydown(event: Event): void {
  const rt = getForumRt()
  if (!rt) {
    return
  }
  const { els, state } = rt
  const keyEvent = event as KeyboardEvent
  const target = event.target

  if (target instanceof HTMLTextAreaElement) {
    const inlineBox = target.closest<HTMLElement>(`.${composerCss.inlineComposer}`)
    if (inlineBox) {
      const parentId = inlineBox.dataset.parentId
      if ((keyEvent.metaKey || keyEvent.ctrlKey) && keyEvent.key === 'Enter') {
        keyEvent.preventDefault()
        if (parentId) {
          frSubmitInlineReply(els, state, parentId, target)
        }
      } else if (keyEvent.key === 'Escape') {
        keyEvent.stopPropagation()
        inlineBox.remove()
        state.activeInlineComposer = null
      }
      return
    }
  }

  if (target === els.replyInput) {
    if (state.acMatches.length && els.replyAc && !els.replyAc.hidden) {
      if (keyEvent.key === 'ArrowDown') {
        keyEvent.preventDefault()
        state.acIndex = (state.acIndex + 1) % state.acMatches.length
        for (const [i, item] of [
          ...els.replyAc.querySelectorAll<HTMLElement>(`.${css.acItem}`)
        ].entries()) {
          item.dataset.active = String(i === state.acIndex)
        }
        return
      }
      if (keyEvent.key === 'ArrowUp') {
        keyEvent.preventDefault()
        state.acIndex =
          (state.acIndex - 1 + state.acMatches.length) %
          state.acMatches.length
        for (const [i, item] of [
          ...els.replyAc.querySelectorAll<HTMLElement>(`.${css.acItem}`)
        ].entries()) {
          item.dataset.active = String(i === state.acIndex)
        }
        return
      }
      if (keyEvent.key === 'Enter' || keyEvent.key === 'Tab') {
        keyEvent.preventDefault()
        frApplyAc(els, state, state.acIndex)
        return
      }
      if (keyEvent.key === 'Escape') {
        frHideAc(els, state)
        return
      }
    }
    if ((keyEvent.metaKey || keyEvent.ctrlKey) && keyEvent.key === 'Enter') {
      keyEvent.preventDefault()
      frPostTopReply(els, state)
    }
    return
  }

  if (target === els.palInput) {
    const items = [
      ...(els.palList?.querySelectorAll<HTMLElement>(`.${css.palItem}`) ?? [])
    ]
    if (keyEvent.key === 'ArrowDown') {
      keyEvent.preventDefault()
      state.palIdx = (state.palIdx + 1) % Math.max(1, items.length)
      frRenderPalette(els, state)
    } else if (keyEvent.key === 'ArrowUp') {
      keyEvent.preventDefault()
      state.palIdx =
        (state.palIdx - 1 + items.length) % Math.max(1, items.length)
      frRenderPalette(els, state)
    } else if (keyEvent.key === 'Enter' && items[state.palIdx]) {
      keyEvent.preventDefault()
      items[state.palIdx].click()
    }
  }
}

export function handleSubmit(event: Event): void {
  const rt = getForumRt()
  if (!rt) {
    return
  }
  const { els, state } = rt
  if (event.target !== els.ntForm) {
    return
  }
  event.preventDefault()
  const title = els.ntTitle?.value.trim() || ''
  const body = els.ntBody?.value.trim() || ''
  if (!title || !body) {
    return
  }
  const id = `t-${state.threadSeq}`
  const num = `#${state.threadSeq}`
  state.threadSeq += 1
  const codeBody = els.ntCodeBody?.value.trim() || ''
  const codeFile = els.ntCodeFile?.value.trim() || 'snippet.css'
  const newThread: FrThread = {
    id,
    num,
    channel: els.ntChannel?.value || 'design',
    kind: els.ntKind?.value || 'discussion',
    title,
    preview: body.slice(0, 96),
    authorId: state.payload.currentUserId,
    time: 'now',
    updatedLabel: 'Updated just now',
    createdLabel: 'Just now',
    createdAt: Date.now() / 1000,
    views: '1',
    readTime: '1 min',
    unread: false,
    saved: false,
    votes: 1,
    upvoted: true,
    tags: [els.ntChannel?.value || 'design'],
    relatedIds: ['t-1496'],
    opParagraphs: body.split(FR_PARA_RE).filter(Boolean),
    code: codeBody
      ? { filename: codeFile, language: 'css', code: codeBody }
      : undefined,
    reactions: [],
    replies: []
  }
  state.extraThreads.unshift(newThread)
  state.threads.unshift(newThread)
  state.channelFilter = 'all'
  state.statusFilter = 'all'
  state.authorFilter = null
  state.tagFilter = null
  if (els.ntModal) {
    els.ntModal.hidden = true
  }
  frSavePersisted(state)
  frOpenThread(els, state, id)
  frToast(`Published ${num}`)
}

export function syncThreadScroll(): void {
  const rt = getForumRt()
  if (!rt) {
    return
  }
  const { els, state } = rt
  if (state.scrollRaf) {
    return
  }
  state.scrollRaf = requestAnimationFrame(() => {
    state.scrollRaf = 0
    frUpdateScrollUI(els, state)
  })
}
