import * as composerCss from './Composer/style.css'
import * as contextPaneCss from './ContextPane/style.css'
import * as messageCss from './Message/style.css'
import * as navPaneCss from './NavPane/style.css'
import * as css from './style.css'
interface ChatMember {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  presence: string
  illustrated?: boolean
}

interface ChatMedia {
  url: string
  alt: string
  caption: string
}

interface ChatFile {
  ext: string
  name: string
  meta: string
  summary: string
}

interface ChatCodeBlock {
  filename: string
  lang: string
  code: string
}

interface ChatPollOption {
  label: string
  votes: number
}

interface ChatPoll {
  id: string
  question: string
  options: ChatPollOption[]
}

interface ChatReply {
  id: string
  authorId: string
  time: string
  text: string
  photo?: ChatMedia
}

interface ChatMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: 'default' | 'decision'
  decisionStatus?: 'Agreed' | 'Open'
  pinned?: boolean
  bookmarked?: boolean
  mentionIds?: string[]
  quote?: { authorId: string; snippet: string }
  media?: ChatMedia[]
  code?: ChatCodeBlock
  file?: ChatFile
  poll?: ChatPoll
  reactions: Record<string, number>
  replies: ChatReply[]
  edited?: boolean
}

interface ChatConversation {
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  memberId?: string
  unread: number
  lastReadLabel?: string
  catchupSummary?: string
  typingText?: string
  muted?: boolean
  liveHuddleCount?: number
  dateLabel: string
  messages: ChatMessage[]
}

interface SlashCommand {
  cmd: string
  label: string
  desc: string
}

interface ChatPayload {
  currentUserId: string
  members: Record<string, ChatMember>
  conversations: ChatConversation[]
  quickEmojis: string[]
  emojiCats: Record<string, string[]>
  samplePhotos: ChatMedia[]
  slashCommands: SlashCommand[]
  presenceOptions: string[]
}

interface ChatPersistedState {
  conversations: ChatConversation[]
  myPresence: string
  density: 'balanced' | 'compact'
  votedPolls: Record<string, number>
  myReactions: Record<string, boolean>
}

interface ChatState {
  payload: ChatPayload
  conversations: ChatConversation[]
  activeConvId: string
  activeThreadMsgId: string
  activeCtxTab: 'thread' | 'decisions' | 'files' | 'people'
  navFilter: 'all' | 'unread' | 'mentions' | 'saved'
  navSearch: string
  inSearch: string
  myPresence: string
  density: 'balanced' | 'compact'
  decisionDraft: boolean
  quoteDraft: { authorId: string; snippet: string } | null
  emojiTargetMsgId: string | null
  votedPolls: Record<string, number>
  myReactions: Record<string, boolean>
  huddleActive: boolean
  huddleMuted: boolean
  huddleSec: number
  huddleTimerId: number | null
  toastTimerId: number | null
  photoIdx: number
  slashIdx: number
  slashItems: Array<{ value: string; label: string; desc: string; kind: 'slash' | 'mention' }>
  seq: number
}

interface ChatElements {
  root: HTMLElement
  channelList: HTMLElement | null
  dmList: HTMLElement | null
  channelsSection: HTMLElement | null
  dmsSection: HTMLElement | null
  navEmpty: HTMLElement | null
  navSearch: HTMLInputElement | null
  unreadTotal: HTMLElement | null
  onlineCount: HTMLElement | null
  meDot: HTMLElement | null
  myPresenceSelect: HTMLSelectElement | null
  stageSigil: HTMLElement | null
  stageTitle: HTMLElement | null
  stageTopic: HTMLElement | null
  huddleBtn: HTMLButtonElement | null
  huddleBar: HTMLElement | null
  huddleLabel: HTMLElement | null
  huddleTimer: HTMLElement | null
  huddleMuteBtn: HTMLButtonElement | null
  pinStrip: HTMLElement | null
  pinSummary: HTMLElement | null
  inSearchBar: HTMLElement | null
  inSearchInput: HTMLInputElement | null
  inSearchCount: HTMLElement | null
  searchToggleBtn: HTMLButtonElement | null
  densityBtn: HTMLButtonElement | null
  catchupBar: HTMLElement | null
  cuTitle: HTMLElement | null
  cuText: HTMLElement | null
  streamScroll: HTMLElement | null
  introSigil: HTMLElement | null
  introTitle: HTMLElement | null
  introDesc: HTMLElement | null
  dateRule: HTMLElement | null
  messagesWrap: HTMLElement | null
  typingText: HTMLElement | null
  slashPop: HTMLElement | null
  draftBar: HTMLElement | null
  draftLabel: HTMLElement | null
  composerInput: HTMLTextAreaElement | null
  decisionToolBtn: HTMLButtonElement | null
  decisionsCount: HTMLElement | null
  threadRoot: HTMLElement | null
  threadReplyLabel: HTMLElement | null
  threadReplies: HTMLElement | null
  threadInput: HTMLTextAreaElement | null
  decisionsList: HTMLElement | null
  filesList: HTMLElement | null
  peopleList: HTMLElement | null
  emojiPop: HTMLElement | null
  ncModal: HTMLElement | null
  ncForm: HTMLFormElement | null
  ncName: HTMLInputElement | null
  ncTopic: HTMLInputElement | null
  pollModal: HTMLElement | null
  pollForm: HTMLFormElement | null
  pollQ: HTMLInputElement | null
  pollOpts: HTMLInputElement | null
  lightbox: HTMLElement | null
  lbImg: HTMLImageElement | null
  lbCap: HTMLElement | null
  toast: HTMLElement | null
}

type NavWindow = Window & {
  navigation?: {
    addEventListener: (type: string, listener: EventListener) => void
  }
}

const CHAT_STORAGE_KEY = 'chat_state_v2'
const INLINE_TOKEN_RE = /(`[^`]+`|@[a-z0-9_]+|#[a-z0-9-]+)/gi
const SLASH_QUERY_RE = /^\/([a-z0-9]*)$/i
const MENTION_QUERY_RE = /(^|\s)@([a-z0-9_]*)$/i
const NON_SLUG_RE = /[^a-z0-9-\s]/g
const SPACES_RE = /\s+/g
const DASHES_RE = /-+/g
const TRIM_DASH_RE = /^-|-$/g
const ESC_AMP_RE = /&/g
const ESC_LT_RE = /</g
const ESC_GT_RE = />/g
const ESC_QUOT_RE = /"/g

type ChatRuntime = { root: HTMLElement; els: ChatElements; state: ChatState }
type ChatRoot = HTMLElement & { __chatRt?: ChatRuntime }

function getChatRt(): ChatRuntime | null {
  return (document.getElementById('chat') as ChatRoot | null)?.__chatRt ?? null
}

function chEscape(val: string): string {
  return String(val)
    .replace(ESC_AMP_RE, '&amp;')
    .replace(ESC_LT_RE, '&lt;')
    .replace(ESC_GT_RE, '&gt;')
    .replace(ESC_QUOT_RE, '&quot;')
}

function chPresenceClass(presence: string): string {
  if (presence === 'Active') return 'active'
  if (presence === 'Deep focus') return 'focus'
  if (presence === 'In a huddle') return 'huddle'
  return 'away'
}

function chFormatNow(): string {
  const d = new Date()
  let hours = d.getHours()
  const mins = String(d.getMinutes()).padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12
  if (hours === 0) hours = 12
  return `${hours}:${mins} ${suffix}`
}

function chFormatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = String(Math.floor(s / 60)).padStart(2, '0')
  const r = String(s % 60).padStart(2, '0')
  return `${m}:${r}`
}

function chSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(NON_SLUG_RE, '')
    .replace(SPACES_RE, '-')
    .replace(DASHES_RE, '-')
    .replace(TRIM_DASH_RE, '')
}

function chIconSvg(name: string, size = 14): string {
  if (name === 'smiley') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.07,48c-10.29,17.79-27.39,28-46.93,28s-36.64-10.21-46.93-28a8,8,0,1,1,13.86-8c7.46,12.91,19.2,20,33.07,20s25.61-7.09,33.07-20a8,8,0,1,1,13.86,8Z"/></svg>`
  }
  if (name === 'thread') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216l12.47-37.4a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>`
  }
  if (name === 'quote') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M100,56H40A16,16,0,0,0,24,72v64a16,16,0,0,0,16,16H92v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,100,56ZM92,136H40V72H92ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h52v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Zm-8,80H156V72h52Z"/></svg>`
  }
  if (name === 'pin') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,168h-9.29L185.54,62.14,196.42,52A8,8,0,0,0,192,38H64a8,8,0,0,0-4.42,14l10.88,10.14L49.29,168H40a8,8,0,0,0,0,16h80v56a8,8,0,0,0,16,0V184h80a8,8,0,0,0,0-16ZM85.62,54h84.76l-.83,4.14L190.46,168H65.54L86.45,58.14Z"/></svg>`
  }
  if (name === 'save') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z"/></svg>`
  }
  if (name === 'trash') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"/></svg>`
  }
  if (name === 'check-circle') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>`
  }
  if (name === 'download') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>`
  }
  if (name === 'headphones') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M201.89,54.66A104.08,104.08,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88,88,0,0,1,190.2,65.94,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h16a24,24,0,0,0,24-24V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v48a8,8,0,0,1-8,8Z"/></svg>`
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M208,128v8a80,80,0,0,1-160,0v-8a80,80,0,0,1,160,0Zm-16,0a64,64,0,0,0-128,0v8a64,64,0,0,0,128,0Z"/></svg>`
}

function chBuildHref(
  convId: string,
  state: Pick<ChatState, 'navFilter' | 'navSearch' | 'activeCtxTab' | 'activeThreadMsgId'>,
  overrides: Partial<{
    filter: ChatState['navFilter']
    q: string
    panel: ChatState['activeCtxTab']
    thread: string | null
  }> = {}
): string {
  const params = new URLSearchParams()
  const filter = overrides.filter ?? state.navFilter
  const q = overrides.q !== undefined ? overrides.q : state.navSearch
  const panel = overrides.panel ?? state.activeCtxTab
  const thread = overrides.thread !== undefined ? overrides.thread : state.activeThreadMsgId

  if (filter && filter !== 'all') params.set('filter', filter)
  if (q && q.trim()) params.set('q', q.trim())
  if (panel && panel !== 'thread') params.set('panel', panel)
  if (panel === 'thread' && thread) params.set('thread', thread)

  const qs = params.toString()
  const base = `/chat/${encodeURIComponent(convId)}`
  return qs ? `${base}?${qs}` : base
}

function chRenderRichText(text: string, convId?: string, state?: ChatState): string {
  const out: string[] = []
  let last = 0
  INLINE_TOKEN_RE.lastIndex = 0
  let match = INLINE_TOKEN_RE.exec(text)
  while (match !== null) {
    if (match.index > last) {
      out.push(chEscape(text.slice(last, match.index)))
    }
    const raw = match[0]
    if (raw.startsWith('`') && raw.endsWith('`') && raw.length > 2) {
      out.push(`<code>${chEscape(raw.slice(1, -1))}</code>`)
    } else if (raw.startsWith('@') && convId && state) {
      const href = chBuildHref(convId, state, { panel: 'people', thread: null })
      out.push(`<a href="${chEscape(href)}" class="${css.inlineRef}" data-mention-handle="${chEscape(raw)}">${chEscape(raw)}</a>`)
    } else if (raw.startsWith('#') && state) {
      const slug = raw.slice(1).toLowerCase()
      const href = chBuildHref(slug, state, { thread: null })
      out.push(`<a href="${chEscape(href)}" class="${css.inlineRef}" data-jump-channel="${chEscape(raw.slice(1))}">${chEscape(raw)}</a>`)
    } else if (raw.startsWith('@')) {
      out.push(`<button type="button" class="${css.inlineRef}" data-mention-handle="${chEscape(raw)}">${chEscape(raw)}</button>`)
    } else if (raw.startsWith('#')) {
      out.push(`<button type="button" class="${css.inlineRef}" data-jump-channel="${chEscape(raw.slice(1))}">${chEscape(raw)}</button>`)
    } else {
      out.push(chEscape(raw))
    }
    last = match.index + raw.length
    match = INLINE_TOKEN_RE.exec(text)
  }
  if (last < text.length) {
    out.push(chEscape(text.slice(last)))
  }
  return out.join('')
}

function chGetPayload(root: HTMLElement): ChatPayload | null {
  const el = root.querySelector('#chat-payload')
  const raw = el?.getAttribute('data-json')
  if (!raw) return null
  try {
    return JSON.parse(raw) as ChatPayload
  } catch {
    return null
  }
}

function chLoadPersisted(): ChatPersistedState | null {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ChatPersistedState
  } catch {
    return null
  }
}

function chSave(state: ChatState): void {
  try {
    const data: ChatPersistedState = {
      conversations: state.conversations,
      myPresence: state.myPresence,
      density: state.density,
      votedPolls: state.votedPolls,
      myReactions: state.myReactions
    }
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(data))
  } catch {
    // WHY: localStorage can fail in private browsing or restricted iframes.
  }
}

function chGetConv(state: ChatState): ChatConversation {
  return state.conversations.find((c) => c.id === state.activeConvId) ?? state.conversations[0]
}

function chFindMsg(conv: ChatConversation, msgId: string): ChatMessage | undefined {
  return conv.messages.find((m) => m.id === msgId)
}

function chShowToast(els: ChatElements, state: ChatState, text: string): void {
  if (!els.toast) return
  els.toast.textContent = text
  els.toast.hidden = false
  if (state.toastTimerId !== null) window.clearTimeout(state.toastTimerId)
  state.toastTimerId = window.setTimeout(() => {
    if (els.toast) els.toast.hidden = true
  }, 2400)
}

function chQueryEls(root: HTMLElement): ChatElements {
  return {
    root,
    channelList: root.querySelector('#ch-channel-list'),
    dmList: root.querySelector('#ch-dm-list'),
    channelsSection: root.querySelector('#ch-channels-section'),
    dmsSection: root.querySelector('#ch-dms-section'),
    navEmpty: root.querySelector('#ch-nav-empty'),
    navSearch: root.querySelector('#ch-nav-search'),
    unreadTotal: root.querySelector('#ch-unread-total'),
    onlineCount: root.querySelector('#ch-online-count'),
    meDot: root.querySelector('#ch-me-dot'),
    myPresenceSelect: root.querySelector('#ch-my-presence'),
    stageSigil: root.querySelector('#ch-stage-sigil'),
    stageTitle: root.querySelector('#ch-stage-title'),
    stageTopic: root.querySelector('#ch-stage-topic'),
    huddleBtn: root.querySelector('#ch-huddle-btn'),
    huddleBar: root.querySelector('#ch-huddle-bar'),
    huddleLabel: root.querySelector('#ch-huddle-label'),
    huddleTimer: root.querySelector('#ch-huddle-timer'),
    huddleMuteBtn: root.querySelector('#ch-huddle-mute'),
    pinStrip: root.querySelector('#ch-pin-strip'),
    pinSummary: root.querySelector('#ch-pin-summary'),
    inSearchBar: root.querySelector('#ch-insearch-bar'),
    inSearchInput: root.querySelector('#ch-insearch-input'),
    inSearchCount: root.querySelector('#ch-insearch-count'),
    searchToggleBtn: root.querySelector('#ch-search-toggle-btn'),
    densityBtn: root.querySelector('#ch-density-btn'),
    catchupBar: root.querySelector('#ch-catchup-bar'),
    cuTitle: root.querySelector('#ch-cu-title'),
    cuText: root.querySelector('#ch-cu-text'),
    streamScroll: root.querySelector('#ch-stream-scroll'),
    introSigil: root.querySelector('#ch-intro-sigil'),
    introTitle: root.querySelector('#ch-intro-title'),
    introDesc: root.querySelector('#ch-intro-desc'),
    dateRule: root.querySelector('#ch-date-rule'),
    messagesWrap: root.querySelector('#ch-messages'),
    typingText: root.querySelector('#ch-typing-text'),
    slashPop: root.querySelector('#ch-slash-pop'),
    draftBar: root.querySelector('#ch-draft-bar'),
    draftLabel: root.querySelector('#ch-draft-label'),
    composerInput: root.querySelector('#ch-composer-input'),
    decisionToolBtn: root.querySelector('#ch-tool-decision'),
    decisionsCount: root.querySelector('#ch-decisions-count'),
    threadRoot: root.querySelector('#ch-thread-root'),
    threadReplyLabel: root.querySelector('#ch-thread-reply-label'),
    threadReplies: root.querySelector('#ch-thread-replies'),
    threadInput: root.querySelector('#ch-thread-input'),
    decisionsList: root.querySelector('#ch-decisions-list'),
    filesList: root.querySelector('#ch-files-list'),
    peopleList: root.querySelector('#ch-people-list'),
    emojiPop: root.querySelector('#ch-emoji-pop'),
    ncModal: root.querySelector('#ch-new-channel-modal'),
    ncForm: root.querySelector('#ch-nc-form'),
    ncName: root.querySelector('#ch-nc-name'),
    ncTopic: root.querySelector('#ch-nc-topic'),
    pollModal: root.querySelector('#ch-poll-modal'),
    pollForm: root.querySelector('#ch-poll-form'),
    pollQ: root.querySelector('#ch-pm-q'),
    pollOpts: root.querySelector('#ch-pm-opts'),
    lightbox: root.querySelector('#ch-lightbox'),
    lbImg: root.querySelector('#ch-lb-img'),
    lbCap: root.querySelector('#ch-lb-cap'),
    toast: root.querySelector('#ch-toast')
  }
}

function chMatchesNavFilter(conv: ChatConversation, state: ChatState): boolean {
  const q = state.navSearch.trim().toLowerCase()
  if (q) {
    const hay = `${conv.name} ${conv.topic}`.toLowerCase()
    if (!hay.includes(q)) return false
  }
  if (state.navFilter === 'unread') return conv.unread > 0
  if (state.navFilter === 'mentions') {
    const meHandle = state.payload.members[state.payload.currentUserId]?.handle.toLowerCase() ?? '@nina'
    return conv.messages.some(
      (m) => m.mentionIds?.includes(state.payload.currentUserId) || m.text.toLowerCase().includes(meHandle) || m.text.toLowerCase().includes('@nina')
    )
  }
  if (state.navFilter === 'saved') {
    return conv.messages.some((m) => m.bookmarked)
  }
  return true
}

function chRenderNav(els: ChatElements, state: ChatState): void {
  const totalUnread = state.conversations.reduce((sum, c) => sum + c.unread, 0)
  if (els.unreadTotal) els.unreadTotal.textContent = String(totalUnread)

  const me = state.payload.members[state.payload.currentUserId]
  if (me) me.presence = state.myPresence
  if (els.meDot) {
    els.meDot.className = css.dot
    els.meDot.dataset.size = 'xs'
    els.meDot.dataset.presence = chPresenceClass(state.myPresence)
  }
  const activeCount = Object.values(state.payload.members).filter((m) => m.presence !== 'Away').length
  if (els.onlineCount) els.onlineCount.textContent = `${activeCount} active`

  const channels = state.conversations.filter((c) => c.kind === 'channel' && chMatchesNavFilter(c, state))
  const dms = state.conversations.filter((c) => c.kind === 'dm' && chMatchesNavFilter(c, state))

  if (els.channelList) {
    els.channelList.innerHTML = channels
      .map((ch) => {
        const huddle = ch.liveHuddleCount
          ? `<span class="${navPaneCss.convHuddle}" title="${ch.liveHuddleCount} in huddle">${chIconSvg('headphones', 12)}${ch.liveHuddleCount}</span>`
          : ''
        const badge = ch.unread > 0 ? `<span class="${navPaneCss.unreadNum}">${ch.unread}</span>` : ''
        const href = chBuildHref(ch.id, state, { thread: null })
        return `<a href="${chEscape(href)}" class="${navPaneCss.convRow}" data-unread="${ch.unread > 0}" data-conv-id="${chEscape(ch.id)}" data-active="${ch.id === state.activeConvId}"><span class="${navPaneCss.convSigil}" aria-hidden="true">#</span><span class="${navPaneCss.convName}">${chEscape(ch.name)}</span>${huddle}${badge}</a>`
      })
      .join('')
  }
  if (els.channelsSection) els.channelsSection.hidden = channels.length === 0

  if (els.dmList) {
    els.dmList.innerHTML = dms
      .map((dm) => {
        const m = (dm.memberId ? state.payload.members[dm.memberId] : undefined) ?? state.payload.members.maya
        const last = dm.messages[dm.messages.length - 1]
        const preview = dm.typingText ? 'typing…' : (last?.text ?? '')
        const badge = dm.unread > 0 ? `<span class="${navPaneCss.unreadNum}">${dm.unread}</span>` : ''
        const href = chBuildHref(dm.id, state, { thread: null })
        return `<a href="${chEscape(href)}" class="${navPaneCss.convRow}" data-kind="dm" data-unread="${dm.unread > 0}" data-conv-id="${chEscape(dm.id)}" data-active="${dm.id === state.activeConvId}"><span class="${css.avWrap}"><img src="${chEscape(m.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="xs" data-illus="${Boolean(m.illustrated)}" /><span class="${css.dot}" data-size="xs" data-presence="${chPresenceClass(m.presence)}" aria-hidden="true"></span></span><span class="${navPaneCss.dmMeta}"><span class="${navPaneCss.convName}">${chEscape(m.name)}</span><span class="${navPaneCss.dmSub}" data-typing="${Boolean(dm.typingText)}">${chEscape(preview)}</span></span>${badge}</a>`
      })
      .join('')
  }
  if (els.dmsSection) els.dmsSection.hidden = dms.length === 0
  if (els.navEmpty) els.navEmpty.hidden = channels.length + dms.length > 0

  els.root.querySelectorAll<HTMLElement>('[data-nav-filter]').forEach((btn) => {
    const f = btn.getAttribute('data-nav-filter') as ChatState['navFilter']
    const active = f === state.navFilter
    btn.setAttribute('data-active', String(active))
    btn.setAttribute('aria-selected', String(active))
    if (btn instanceof HTMLAnchorElement) {
      btn.setAttribute('href', chBuildHref(state.activeConvId, state, { filter: f }))
    }
  })
}

function chRenderMessageHtml(msg: ChatMessage, grouped: boolean, state: ChatState): string {
  const author = state.payload.members[msg.authorId] ?? state.payload.members.nina
  const isMe = msg.authorId === state.payload.currentUserId
  const shortTime = msg.time.replace(' AM', '').replace(' PM', '')
  const gutter = grouped
    ? `<time class="${messageCss.groupTime}">${chEscape(shortTime)}</time>`
    : `<div class="${css.avWrap}"><img src="${chEscape(author.avatar)}" alt="${chEscape(author.name)}" referrerpolicy="no-referrer" class="${css.avatar}" data-illus="${Boolean(author.illustrated)}" /><span class="${css.dot}" data-size="sm" data-presence="${chPresenceClass(author.presence)}" aria-hidden="true"></span></div>`

  const quote = msg.quote
    ? `<div class="${messageCss.quoteRef}"><span class="${messageCss.quoteAuthor}">${chEscape(state.payload.members[msg.quote.authorId]?.name ?? 'Member')}</span><span class="${messageCss.quoteSnippet}">${chEscape(msg.quote.snippet)}</span></div>`
    : ''

  const head = grouped
    ? ''
    : `<header class="${messageCss.msgHead}"><strong class="${messageCss.msgAuthor}">${chEscape(author.name)}</strong><span class="${messageCss.msgRole}">${chEscape(author.role)}</span><span aria-hidden="true">·</span><time class="${messageCss.msgTime}">${chEscape(msg.time)}</time>${msg.edited ? `<span class="${messageCss.msgEdited}">edited</span>` : ''}${msg.pinned ? `<span class="${messageCss.msgPinFlag}">Pinned</span>` : ''}</header>`

  const decisionHref = chBuildHref(state.activeConvId, state, { panel: 'decisions', thread: null })
  const decision =
    msg.kind === 'decision'
      ? `<div class="${messageCss.decisionMeta}">${chIconSvg('check-circle', 13)}<span>Decision · ${chEscape(msg.decisionStatus ?? 'Agreed')}</span><a href="${chEscape(decisionHref)}" class="${messageCss.decisionJump}" data-action="open-decisions">View ledger</a></div>`
      : ''

  const media =
    msg.media && msg.media.length > 0
      ? `<div class="${messageCss.mediaGrid}" data-layout="${msg.media.length === 1 ? 'single' : 'grid'}">${msg.media
          .map(
            (item) =>
              `<button type="button" class="${messageCss.mediaTile}" data-lightbox="${chEscape(item.url)}" data-caption="${chEscape(item.caption)}"><img src="${chEscape(item.url)}" alt="${chEscape(item.alt)}" referrerpolicy="no-referrer" /></button>`
          )
          .join('')}</div>`
      : ''

  const code = msg.code
    ? `<div class="${messageCss.codeWrap}"><div class="${messageCss.codeTop}"><span>${chEscape(msg.code.filename)}</span><button type="button" class="${messageCss.copyCode}" data-copy-code="${chEscape(msg.id)}">Copy</button></div><pre><code>${chEscape(msg.code.code)}</code></pre></div>`
    : ''

  const file = msg.file
    ? `<button type="button" class="${messageCss.fileCard}" data-copy-file="${chEscape(msg.file.summary)}"><span class="${messageCss.fcExt}">${chEscape(msg.file.ext)}</span><div class="${messageCss.fcCopy}"><strong>${chEscape(msg.file.name)}</strong><span>${chEscape(msg.file.meta)}</span></div>${chIconSvg('download', 14)}</button>`
    : ''

  let poll = ''
  if (msg.poll) {
    const totalVotes = msg.poll.options.reduce((sum, o) => sum + o.votes, 0)
    const votedIdx = state.votedPolls[msg.poll.id]
    const opts = msg.poll.options
      .map((opt, idx) => {
        const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
        return `<button type="button" class="${messageCss.pollOpt}" data-vote-poll="${chEscape(msg.id)}|${idx}" aria-pressed="${votedIdx === idx}"><span class="${messageCss.poFill}" style="transform: scaleX(${pct / 100})" aria-hidden="true"></span><span class="${messageCss.poLbl}">${chEscape(opt.label)}</span><span class="${messageCss.poPct}">${pct}%</span></button>`
      })
      .join('')
    poll = `<div class="${messageCss.pollCard}" data-poll-id="${chEscape(msg.poll.id)}"><div class="${messageCss.pollHead}"><strong>${chEscape(msg.poll.question)}</strong><span>${totalVotes} votes</span></div><div class="${messageCss.pollOpts}">${opts}</div></div>`
  }

  const rxEntries = Object.entries(msg.reactions).filter(([, n]) => n > 0)
  const rx =
    rxEntries.length > 0 || msg.bookmarked
      ? `<div class="${messageCss.msgRx}">${rxEntries
          .map(([emoji, count]) => {
            const key = `${msg.id}|${emoji}`
            return `<button type="button" class="${messageCss.rxChip}" data-react-msg="${chEscape(key)}" aria-pressed="${Boolean(state.myReactions[key])}"><span>${emoji}</span><span class="${messageCss.rxN}">${count}</span></button>`
          })
          .join('')}<button type="button" class="${messageCss.rxAdd}" data-open-emoji-for="${chEscape(msg.id)}" aria-label="Add reaction">+</button>${msg.bookmarked ? `<span class="${messageCss.savedNote}">Saved</span>` : ''}</div>`
      : ''

  let thread = ''
  if (msg.replies.length > 0) {
    const seen = new Set<string>()
    const avs = msg.replies
      .map((r) => state.payload.members[r.authorId])
      .filter((m): m is ChatMember => {
        if (!m || seen.has(m.id)) return false
        seen.add(m.id)
        return true
      })
      .slice(0, 3)
      .map((m) => `<img src="${chEscape(m.avatar)}" alt="" referrerpolicy="no-referrer" data-illus="${Boolean(m.illustrated)}" />`)
      .join('')
    const label = msg.replies.length === 1 ? '1 reply' : `${msg.replies.length} replies`
    const threadHref = chBuildHref(state.activeConvId, state, { panel: 'thread', thread: msg.id })
    thread = `<a href="${chEscape(threadHref)}" class="${messageCss.threadLink}" data-open-thread="${chEscape(msg.id)}"><span class="${messageCss.threadAvs}" aria-hidden="true">${avs}</span><span class="${messageCss.threadCount}">${label}</span><span class="${messageCss.threadOpen}">Open thread</span></a>`
  }

  const delBtn = isMe
    ? `<button type="button" data-delete-msg="${chEscape(msg.id)}" title="Delete" aria-label="Delete message">${chIconSvg('trash', 14)}</button>`
    : ''

  const q = state.inSearch.trim().toLowerCase()
  const hit = q ? `${author.name} ${msg.text}`.toLowerCase().includes(q) : false
  const replyHref = chBuildHref(state.activeConvId, state, { panel: 'thread', thread: msg.id })

  return `<article class="${messageCss.msg}" data-grouped="${grouped}" data-kind="${msg.kind ?? 'text'}" data-search-hit="${Boolean(q && hit)}" data-hidden="${Boolean(q && !hit)}" data-msg-id="${chEscape(msg.id)}" data-author-id="${chEscape(msg.authorId)}"><div class="${messageCss.msgGutter}">${gutter}</div><div class="${messageCss.msgBody}">${quote}${head}${decision}<p class="${messageCss.msgText}">${chRenderRichText(msg.text, state.activeConvId, state)}</p>${media}${code}${file}${poll}${rx}${thread}</div><div class="${messageCss.msgToolbar}" aria-label="Message actions"><button type="button" data-open-emoji-for="${chEscape(msg.id)}" title="React" aria-label="Add reaction">${chIconSvg('smiley', 14)}</button><a href="${chEscape(replyHref)}" data-open-thread="${chEscape(msg.id)}" title="Reply in thread" aria-label="Reply in thread">${chIconSvg('thread', 14)}</a><button type="button" data-reply-quote="${chEscape(msg.id)}" title="Quote reply" aria-label="Quote reply">${chIconSvg('quote', 14)}</button><button type="button" data-toggle-pin="${chEscape(msg.id)}" title="${msg.pinned ? 'Unpin' : 'Pin as decision'}" aria-label="Toggle pin" aria-pressed="${Boolean(msg.pinned)}">${chIconSvg('pin', 14)}</button><button type="button" data-toggle-save="${chEscape(msg.id)}" title="${msg.bookmarked ? 'Remove bookmark' : 'Save message'}" aria-label="Toggle bookmark" aria-pressed="${Boolean(msg.bookmarked)}">${chIconSvg('save', 14)}</button>${delBtn}</div></article>`
}

function chRenderStage(els: ChatElements, state: ChatState): void {
  const conv = chGetConv(state)
  const sigil = conv.kind === 'channel' ? '#' : '@'
  if (els.stageSigil) els.stageSigil.textContent = sigil
  if (els.stageTitle) els.stageTitle.textContent = conv.name
  if (els.stageTopic) els.stageTopic.textContent = conv.topic
  if (els.introSigil) els.introSigil.textContent = sigil
  if (els.introTitle) els.introTitle.textContent = conv.name
  if (els.introDesc) els.introDesc.textContent = conv.topic
  if (els.dateRule) els.dateRule.innerHTML = `<span>${chEscape(conv.dateLabel)}</span>`
  if (els.typingText) els.typingText.textContent = conv.typingText ?? ''
  if (els.composerInput) {
    els.composerInput.placeholder = `Message ${sigil}${conv.name}…`
  }

  const pinned = conv.messages.filter((m) => m.pinned || m.kind === 'decision')
  if (els.decisionsCount) els.decisionsCount.textContent = String(pinned.length)
  if (els.pinStrip) els.pinStrip.hidden = pinned.length === 0
  if (els.pinSummary && pinned.length > 0) {
    const noun = pinned.length === 1 ? 'decision' : 'decisions'
    els.pinSummary.textContent = `${pinned.length} ${noun} pinned — ${pinned[0].text.slice(0, 74)}…`
  }

  if (els.catchupBar) {
    const showCatchup = Boolean(conv.catchupSummary && conv.unread > 0)
    els.catchupBar.hidden = !showCatchup
    if (showCatchup && els.cuTitle && els.cuText) {
      els.cuTitle.textContent = `Catch up · ${conv.unread} unread since ${conv.lastReadLabel ?? 'earlier'}`
      els.cuText.textContent = conv.catchupSummary ?? ''
    }
  }

  if (els.messagesWrap) {
    els.messagesWrap.innerHTML = conv.messages
      .map((msg, idx) => {
        const prev = idx > 0 ? conv.messages[idx - 1] : undefined
        const grouped = Boolean(prev && !msg.quote && !msg.kind && !prev.kind && prev.authorId === msg.authorId)
        return chRenderMessageHtml(msg, grouped, state)
      })
      .join('')
  }

  if (els.inSearchCount) {
    const q = state.inSearch.trim().toLowerCase()
    if (!q) {
      els.inSearchCount.textContent = ''
    } else {
      const hits = conv.messages.filter((m) => {
        const name = state.payload.members[m.authorId]?.name ?? ''
        return `${name} ${m.text}`.toLowerCase().includes(q)
      }).length
      els.inSearchCount.textContent = `${hits} match${hits === 1 ? '' : 'es'}`
    }
  }

  if (els.draftBar && els.draftLabel) {
    if (state.quoteDraft) {
      els.draftBar.hidden = false
      const who = state.payload.members[state.quoteDraft.authorId]?.name ?? 'Member'
      els.draftLabel.textContent = `Quoting ${who}: “${state.quoteDraft.snippet}”`
    } else if (state.decisionDraft) {
      els.draftBar.hidden = false
      els.draftLabel.textContent = 'Decision mode — your next message will be pinned to the Decisions ledger'
    } else {
      els.draftBar.hidden = true
    }
  }
  if (els.decisionToolBtn) {
    els.decisionToolBtn.setAttribute('aria-pressed', String(state.decisionDraft))
  }
}

function chRenderInspector(els: ChatElements, state: ChatState): void {
  const conv = chGetConv(state)
  els.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((tab) => {
    const active = tab.getAttribute('data-ctx-tab') === state.activeCtxTab
    tab.setAttribute('data-active', String(active))
    tab.setAttribute('aria-selected', String(active))
  })
  const viewIds: Array<[typeof state.activeCtxTab, string]> = [
    ['thread', '#ch-ctx-thread'],
    ['decisions', '#ch-ctx-decisions'],
    ['files', '#ch-ctx-files'],
    ['people', '#ch-ctx-people']
  ]
  for (const [key, sel] of viewIds) {
    const panel = els.root.querySelector<HTMLElement>(sel)
    if (panel) panel.hidden = state.activeCtxTab !== key
  }

  const threadMsg = chFindMsg(conv, state.activeThreadMsgId) ?? conv.messages[0]
  if (threadMsg && els.threadRoot && els.threadReplyLabel && els.threadReplies) {
    state.activeThreadMsgId = threadMsg.id
    const author = state.payload.members[threadMsg.authorId] ?? state.payload.members.nina
    els.threadRoot.innerHTML = `<div class="${contextPaneCss.trHead}"><img src="${chEscape(author.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="xs" data-illus="${Boolean(author.illustrated)}" /><div><strong>${chEscape(author.name)}</strong><time>${chEscape(threadMsg.time)}</time></div></div><p>${chEscape(threadMsg.text)}</p>`
    const count = threadMsg.replies.length
    els.threadReplyLabel.textContent = count === 1 ? '1 reply' : `${count} replies`
    els.threadReplies.innerHTML =
      count > 0
        ? threadMsg.replies
            .map((rep) => {
              const rm = state.payload.members[rep.authorId] ?? state.payload.members.nina
              const photo = rep.photo
                ? `<button type="button" class="${contextPaneCss.miniPhoto}" data-lightbox="${chEscape(rep.photo.url)}" data-caption="${chEscape(rep.photo.caption)}"><img src="${chEscape(rep.photo.url)}" alt="${chEscape(rep.photo.alt)}" referrerpolicy="no-referrer" /></button>`
                : ''
              return `<div class="${contextPaneCss.tReply}"><img src="${chEscape(rm.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="xs" data-illus="${Boolean(rm.illustrated)}" /><div class="${contextPaneCss.trBody}"><div class="${contextPaneCss.trMeta}"><strong>${chEscape(rm.name)}</strong><time>${chEscape(rep.time)}</time></div><p>${chEscape(rep.text)}</p>${photo}</div></div>`
            })
            .join('')
        : `<p class="${contextPaneCss.ctxEmpty}">No replies yet — start a focused side thread below.</p>`
  } else if (els.threadRoot && els.threadReplyLabel && els.threadReplies) {
    els.threadRoot.innerHTML = `<p class="${contextPaneCss.ctxEmpty}">Select any message to open a thread.</p>`
    els.threadReplyLabel.textContent = '0 replies'
    els.threadReplies.innerHTML = ''
  }

  if (els.decisionsList) {
    const pinned = conv.messages.filter((m) => m.pinned || m.kind === 'decision')
    els.decisionsList.innerHTML =
      pinned.length > 0
        ? pinned
            .map((m) => {
              const who = state.payload.members[m.authorId]?.name ?? 'Member'
              const status = m.decisionStatus ?? 'Agreed'
              const statusKey = status === 'Agreed' ? 'agreed' : 'open'
              return `<div class="${contextPaneCss.decCard}"><div class="${contextPaneCss.decHead}"><strong>${chEscape(who)}</strong><span class="${css.decStatus}" data-status="${statusKey}">${chEscape(status)}</span></div><p>${chEscape(m.text)}</p><div class="${contextPaneCss.decActions}"><button type="button" data-jump-msg="${chEscape(m.id)}">Jump</button><span aria-hidden="true">·</span><button type="button" data-toggle-decision-status="${chEscape(m.id)}">${status === 'Agreed' ? 'Reopen' : 'Mark agreed'}</button><span aria-hidden="true">·</span><button type="button" data-toggle-pin="${chEscape(m.id)}">Unpin</button></div></div>`
            })
            .join('')
        : `<p class="${contextPaneCss.ctxEmpty}">No decisions or pinned notes in this stream yet. Hover any message and click Pin.</p>`
  }

  if (els.filesList) {
    const mediaItems: ChatMedia[] = []
    const fileItems: ChatFile[] = []
    const codeItems: Array<{ id: string; code: ChatCodeBlock }> = []
    for (const m of conv.messages) {
      if (m.media) mediaItems.push(...m.media)
      if (m.file) fileItems.push(m.file)
      if (m.code) codeItems.push({ id: m.id, code: m.code })
    }
    const parts: string[] = []
    if (mediaItems.length > 0) {
      parts.push(
        `<div class="${contextPaneCss.fileGrid}">${mediaItems
          .map(
            (img) =>
              `<button type="button" class="${contextPaneCss.fileThumb}" data-lightbox="${chEscape(img.url)}" data-caption="${chEscape(img.caption)}"><img src="${chEscape(img.url)}" alt="${chEscape(img.alt)}" referrerpolicy="no-referrer" /></button>`
          )
          .join('')}</div>`
      )
    }
    for (const f of fileItems) {
      parts.push(
        `<button type="button" class="${contextPaneCss.fileItem}" data-copy-file="${chEscape(f.summary)}"><div class="${contextPaneCss.fiInfo}"><strong>${chEscape(f.name)}</strong><span>${chEscape(f.meta)}</span></div>${chIconSvg('download', 14)}</button>`
      )
    }
    for (const c of codeItems) {
      parts.push(
        `<button type="button" class="${contextPaneCss.fileItem}" data-copy-code="${chEscape(c.id)}"><div class="${contextPaneCss.fiInfo}"><strong>${chEscape(c.code.filename)}</strong><span>${chEscape(c.code.lang)} snippet</span></div><span class="${contextPaneCss.fiAction}">Copy</span></button>`
      )
    }
    els.filesList.innerHTML = parts.length > 0 ? parts.join('') : `<p class="${contextPaneCss.ctxEmpty}">No shared images, snippets, or files in this stream yet.</p>`
  }

  if (els.peopleList) {
    const members = Object.values(state.payload.members)
    els.peopleList.innerHTML = members
      .map((m) => {
        const dm = state.conversations.find((c) => c.kind === 'dm' && c.memberId === m.id)
        const action =
          m.id !== state.payload.currentUserId && dm
            ? `<a href="${chEscape(chBuildHref(dm.id, state, { thread: null }))}" class="${css.ghostBtn}" data-size="sm" data-conv-id="${chEscape(dm.id)}">Message</a>`
            : ''
        return `<div class="${contextPaneCss.personRow}"><span class="${css.avWrap}"><img src="${chEscape(m.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="sm" data-illus="${Boolean(m.illustrated)}" /><span class="${css.dot}" data-size="xs" data-presence="${chPresenceClass(m.presence)}" aria-hidden="true"></span></span><div class="${contextPaneCss.personInfo}"><strong>${chEscape(m.name)}</strong><span>${chEscape(m.presence)} · ${chEscape(m.role)}</span></div>${action}</div>`
      })
      .join('')
  }
}

function chRenderAll(els: ChatElements, state: ChatState): void {
  els.root.dataset.density = state.density
  if (els.densityBtn) els.densityBtn.setAttribute('aria-pressed', String(state.density === 'compact'))
  if (els.myPresenceSelect) els.myPresenceSelect.value = state.myPresence
  chRenderNav(els, state)
  chRenderStage(els, state)
  chRenderInspector(els, state)
}

function chUpdateSlashMenu(els: ChatElements, state: ChatState): void {
  const input = els.composerInput
  const pop = els.slashPop
  if (!input || !pop) return
  const val = input.value
  const slashMatch = SLASH_QUERY_RE.exec(val)
  const mentionMatch = MENTION_QUERY_RE.exec(val)
  if (slashMatch) {
    const q = slashMatch[1].toLowerCase()
    state.slashItems = state.payload.slashCommands
      .filter((c) => c.cmd.toLowerCase().includes(q) || c.label.toLowerCase().includes(q))
      .map((c) => ({ value: c.cmd, label: c.cmd, desc: c.desc, kind: 'slash' as const }))
  } else if (mentionMatch) {
    const q = mentionMatch[2].toLowerCase()
    state.slashItems = Object.values(state.payload.members)
      .filter((m) => m.name.toLowerCase().includes(q) || m.handle.toLowerCase().includes(q))
      .map((m) => ({ value: m.handle, label: `${m.name}`, desc: m.handle, kind: 'mention' as const }))
  } else {
    state.slashItems = []
  }

  if (state.slashItems.length === 0) {
    pop.hidden = true
    return
  }
  state.slashIdx = Math.min(state.slashIdx, state.slashItems.length - 1)
  pop.hidden = false
  pop.innerHTML = state.slashItems
    .map(
      (item, idx) =>
        `<button type="button" class="${composerCss.slashRow}" data-slash-pick="${idx}" data-active="${idx === state.slashIdx}"><strong>${chEscape(item.label)}</strong><span>${chEscape(item.desc)}</span></button>`
    )
    .join('')
}

function chApplySlashPick(els: ChatElements, state: ChatState, idx: number): void {
  const item = state.slashItems[idx]
  if (!item || !els.composerInput) return
  if (els.slashPop) els.slashPop.hidden = true
  state.slashItems = []
  if (item.kind === 'mention') {
    els.composerInput.value = els.composerInput.value.replace(MENTION_QUERY_RE, `$1${item.value} `)
    els.composerInput.focus()
    return
  }
  els.composerInput.value = ''
  if (item.value === '/poll') {
    if (els.pollModal) els.pollModal.hidden = false
    els.pollQ?.focus()
  } else if (item.value === '/decision') {
    state.decisionDraft = true
    chRenderStage(els, state)
    els.composerInput.focus()
  } else if (item.value === '/code') {
    els.composerInput.value = 'const theme = "espresso"'
    els.composerInput.focus()
  } else if (item.value === '/photo') {
    chPostPhoto(els, state)
  } else if (item.value === '/shrug') {
    els.composerInput.value = '¯\\_(ツ)_/¯'
    els.composerInput.focus()
  }
}

function chAutoGrow(el: HTMLTextAreaElement): void {
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 140)}px`
}

function chScrollBottom(els: ChatElements): void {
  if (!els.streamScroll) return
  els.streamScroll.scrollTop = els.streamScroll.scrollHeight
}

function chPostPhoto(els: ChatElements, state: ChatState): void {
  const conv = chGetConv(state)
  const photo = state.payload.samplePhotos[state.photoIdx % state.payload.samplePhotos.length]
  state.photoIdx += 1
  const msg: ChatMessage = {
    id: `m-u-${state.seq++}`,
    authorId: state.payload.currentUserId,
    time: chFormatNow(),
    text: 'Shared a reference frame:',
    media: [photo],
    reactions: {},
    replies: []
  }
  conv.messages.push(msg)
  chSave(state)
  chRenderAll(els, state)
  chScrollBottom(els)
}

function chSendMessage(els: ChatElements, state: ChatState): void {
  const input = els.composerInput
  if (!input) return
  const text = input.value.trim()
  if (!text) return
  if (text === '/poll') {
    input.value = ''
    if (els.pollModal) els.pollModal.hidden = false
    els.pollQ?.focus()
    return
  }
  const conv = chGetConv(state)
  const msg: ChatMessage = {
    id: `m-u-${state.seq++}`,
    authorId: state.payload.currentUserId,
    time: chFormatNow(),
    text,
    kind: state.decisionDraft ? 'decision' : 'default',
    decisionStatus: state.decisionDraft ? 'Open' : undefined,
    pinned: state.decisionDraft,
    quote: state.quoteDraft ?? undefined,
    reactions: {},
    replies: []
  }
  conv.messages.push(msg)
  input.value = ''
  chAutoGrow(input)
  state.decisionDraft = false
  state.quoteDraft = null
  if (els.slashPop) els.slashPop.hidden = true
  chSave(state)
  chRenderAll(els, state)
  chScrollBottom(els)
}

function chSendThreadReply(els: ChatElements, state: ChatState): void {
  const input = els.threadInput
  if (!input) return
  const text = input.value.trim()
  if (!text) return
  const conv = chGetConv(state)
  const parent = chFindMsg(conv, state.activeThreadMsgId)
  if (!parent) return
  parent.replies.push({
    id: `r-u-${state.seq++}`,
    authorId: state.payload.currentUserId,
    time: chFormatNow(),
    text
  })
  input.value = ''
  chSave(state)
  chRenderStage(els, state)
  chRenderInspector(els, state)
}

function chCloseDrawers(): void {
  document.dispatchEvent(new Event('window:close-drawers'))
}

function chOpenAside(): void {
  document.dispatchEvent(
    new CustomEvent('window:toggle-aside', { detail: { open: true } })
  )
}

function chToggleHuddle(els: ChatElements, state: ChatState, forceLeave = false): void {
  const start = forceLeave ? false : !state.huddleActive
  state.huddleActive = start
  els.root.dataset.huddle = String(start)
  if (els.huddleBtn) els.huddleBtn.setAttribute('aria-pressed', String(start))
  if (els.huddleBar) els.huddleBar.hidden = !start
  if (state.huddleTimerId !== null) {
    window.clearInterval(state.huddleTimerId)
    state.huddleTimerId = null
  }
  if (start) {
    state.huddleSec = 0
    const conv = chGetConv(state)
    const sigil = conv.kind === 'channel' ? '#' : '@'
    if (els.huddleLabel) els.huddleLabel.textContent = `Desk huddle in ${sigil}${conv.name}`
    if (els.huddleTimer) els.huddleTimer.textContent = '00:00'
    state.huddleTimerId = window.setInterval(() => {
      state.huddleSec += 1
      if (els.huddleTimer) els.huddleTimer.textContent = chFormatTimer(state.huddleSec)
    }, 1000)
    chShowToast(els, state, 'Joined desk huddle')
  } else if (forceLeave) {
    chShowToast(els, state, 'Left desk huddle')
  }
}

function chSwitchConversation(els: ChatElements, state: ChatState, convId: string): void {
  const conv = state.conversations.find((c) => c.id === convId)
  if (!conv) return
  state.activeConvId = convId
  state.activeThreadMsgId = conv.messages[0]?.id ?? ''
  state.inSearch = ''
  if (els.inSearchInput) els.inSearchInput.value = ''
  chCloseDrawers()
  chRenderAll(els, state)
}

export function handleClick(ev: Event): void {
  const rt = getChatRt()
  if (!rt) return
  const { root, els, state } = rt
  const target = ev.target as HTMLElement | null
  if (!target) return

  const slashBtn = target.closest<HTMLElement>('[data-slash-pick]')
  if (slashBtn) {
    chApplySlashPick(els, state, Number(slashBtn.getAttribute('data-slash-pick')))
    return
  }

  const convBtn = target.closest<HTMLElement>('[data-conv-id]')
  if (convBtn && !(convBtn instanceof HTMLAnchorElement)) {
    const id = convBtn.getAttribute('data-conv-id')
    if (id) chSwitchConversation(els, state, id)
    return
  }

  const filterBtn = target.closest<HTMLElement>('[data-nav-filter]')
  if (filterBtn) {
    if (filterBtn instanceof HTMLAnchorElement) return
    const f = filterBtn.getAttribute('data-nav-filter') as ChatState['navFilter']
    if (f) {
      state.navFilter = f
      chRenderNav(els, state)
    }
    return
  }

  const ctxTab = target.closest<HTMLElement>('[data-ctx-tab]')
  if (ctxTab) {
    if (ctxTab instanceof HTMLAnchorElement) return
    const tab = ctxTab.getAttribute('data-ctx-tab') as ChatState['activeCtxTab']
    if (tab) {
      state.activeCtxTab = tab
      chRenderInspector(els, state)
    }
    return
  }

  const jumpChannel = target.closest<HTMLElement>('[data-jump-channel]')
  if (jumpChannel) {
    if (jumpChannel instanceof HTMLAnchorElement) return
    const name = jumpChannel.getAttribute('data-jump-channel')?.toLowerCase()
    const match = state.conversations.find((c) => c.name.toLowerCase() === name)
    if (match) {
      chSwitchConversation(els, state, match.id)
    } else {
      chShowToast(els, state, `#${name ?? 'channel'} not found`)
    }
    return
  }

  const mentionBtn = target.closest<HTMLElement>('[data-mention-handle]')
  if (mentionBtn) {
    if (mentionBtn instanceof HTMLAnchorElement) return
    state.activeCtxTab = 'people'
    chOpenAside()
    chRenderInspector(els, state)
    return
  }

  const actionBtn = target.closest<HTMLElement>('[data-action]')
  if (actionBtn) {
    if (actionBtn instanceof HTMLAnchorElement) return
    const act = actionBtn.getAttribute('data-action')
    if (act === 'new-channel') {
      if (els.ncModal) els.ncModal.hidden = false
      els.ncName?.focus()
    } else if (act === 'mark-all-read') {
      for (const c of state.conversations) c.unread = 0
      chSave(state)
      chRenderAll(els, state)
      chShowToast(els, state, 'All conversations marked read')
    } else if (act === 'open-decisions') {
      state.activeCtxTab = 'decisions'
      chOpenAside()
      chRenderInspector(els, state)
    }
    return
  }

  const openThread = target.closest<HTMLElement>('[data-open-thread]')
  if (openThread) {
    if (openThread instanceof HTMLAnchorElement) return
    const id = openThread.getAttribute('data-open-thread')
    if (id) {
      state.activeThreadMsgId = id
      state.activeCtxTab = 'thread'
      chOpenAside()
      chRenderInspector(els, state)
      els.threadInput?.focus()
    }
    return
  }

  const reactBtn = target.closest<HTMLElement>('[data-react-msg]')
  if (reactBtn) {
    const raw = reactBtn.getAttribute('data-react-msg') ?? ''
    const [msgId, emoji] = raw.split('|')
    const conv = chGetConv(state)
    const msg = chFindMsg(conv, msgId)
    if (msg && emoji) {
      const active = Boolean(state.myReactions[raw])
      state.myReactions[raw] = !active
      msg.reactions[emoji] = Math.max(0, (msg.reactions[emoji] ?? 0) + (active ? -1 : 1))
      chSave(state)
      chRenderStage(els, state)
    }
    return
  }

  const emojiFor = target.closest<HTMLElement>('[data-open-emoji-for]')
  if (emojiFor) {
    state.emojiTargetMsgId = emojiFor.getAttribute('data-open-emoji-for')
    if (els.emojiPop) els.emojiPop.hidden = false
    return
  }

  const pickEmoji = target.closest<HTMLElement>('[data-pick-emoji]')
  if (pickEmoji) {
    const emoji = pickEmoji.getAttribute('data-pick-emoji') ?? ''
    if (state.emojiTargetMsgId && emoji) {
      const conv = chGetConv(state)
      const msg = chFindMsg(conv, state.emojiTargetMsgId)
      if (msg) {
        const key = `${msg.id}|${emoji}`
        state.myReactions[key] = true
        msg.reactions[emoji] = (msg.reactions[emoji] ?? 0) + 1
        chSave(state)
        chRenderStage(els, state)
      }
    } else if (els.composerInput && emoji) {
      els.composerInput.value += emoji
      els.composerInput.focus()
    }
    state.emojiTargetMsgId = null
    if (els.emojiPop) els.emojiPop.hidden = true
    return
  }

  const quoteBtn = target.closest<HTMLElement>('[data-reply-quote]')
  if (quoteBtn) {
    const msg = chFindMsg(chGetConv(state), quoteBtn.getAttribute('data-reply-quote') ?? '')
    if (msg) {
      state.quoteDraft = { authorId: msg.authorId, snippet: msg.text.slice(0, 64) }
      chRenderStage(els, state)
      els.composerInput?.focus()
    }
    return
  }

  const pinBtn = target.closest<HTMLElement>('[data-toggle-pin]')
  if (pinBtn) {
    const msg = chFindMsg(chGetConv(state), pinBtn.getAttribute('data-toggle-pin') ?? '')
    if (msg) {
      msg.pinned = !msg.pinned
      if (msg.pinned) {
        msg.kind = 'decision'
        msg.decisionStatus = msg.decisionStatus ?? 'Agreed'
        chShowToast(els, state, 'Pinned to Decisions ledger')
      } else {
        msg.kind = 'default'
        chShowToast(els, state, 'Removed pin')
      }
      chSave(state)
      chRenderStage(els, state)
      chRenderInspector(els, state)
    }
    return
  }

  const decStatusBtn = target.closest<HTMLElement>('[data-toggle-decision-status]')
  if (decStatusBtn) {
    const msg = chFindMsg(chGetConv(state), decStatusBtn.getAttribute('data-toggle-decision-status') ?? '')
    if (msg) {
      msg.decisionStatus = msg.decisionStatus === 'Agreed' ? 'Open' : 'Agreed'
      chSave(state)
      chRenderStage(els, state)
      chRenderInspector(els, state)
    }
    return
  }

  const jumpMsgBtn = target.closest<HTMLElement>('[data-jump-msg]')
  if (jumpMsgBtn) {
    const id = jumpMsgBtn.getAttribute('data-jump-msg') ?? ''
    const el = root.querySelector<HTMLElement>(`.${messageCss.msg}[data-msg-id="${id}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.dataset.searchHit = 'true'
      window.setTimeout(() => delete el.dataset.searchHit, 1400)
    }
    return
  }

  const saveBtn = target.closest<HTMLElement>('[data-toggle-save]')
  if (saveBtn) {
    const msg = chFindMsg(chGetConv(state), saveBtn.getAttribute('data-toggle-save') ?? '')
    if (msg) {
      msg.bookmarked = !msg.bookmarked
      chShowToast(els, state, msg.bookmarked ? 'Saved message' : 'Removed bookmark')
      chSave(state)
      chRenderNav(els, state)
      chRenderStage(els, state)
    }
    return
  }

  const delBtn = target.closest<HTMLElement>('[data-delete-msg]')
  if (delBtn) {
    const id = delBtn.getAttribute('data-delete-msg') ?? ''
    const conv = chGetConv(state)
    conv.messages = conv.messages.filter((m) => m.id !== id)
    chSave(state)
    chRenderAll(els, state)
    chShowToast(els, state, 'Message deleted')
    return
  }

  const votePollBtn = target.closest<HTMLElement>('[data-vote-poll]')
  if (votePollBtn) {
    const [msgId, idxStr] = (votePollBtn.getAttribute('data-vote-poll') ?? '').split('|')
    const idx = Number(idxStr)
    const msg = chFindMsg(chGetConv(state), msgId)
    if (msg?.poll && !Number.isNaN(idx)) {
      const prev = state.votedPolls[msg.poll.id]
      if (typeof prev === 'number' && msg.poll.options[prev]) {
        msg.poll.options[prev].votes = Math.max(0, msg.poll.options[prev].votes - 1)
      }
      if (prev === idx) {
        delete state.votedPolls[msg.poll.id]
      } else {
        state.votedPolls[msg.poll.id] = idx
        if (msg.poll.options[idx]) msg.poll.options[idx].votes += 1
      }
      chSave(state)
      chRenderStage(els, state)
    }
    return
  }

  const copyCodeBtn = target.closest<HTMLElement>('[data-copy-code]')
  if (copyCodeBtn) {
    const msg = chFindMsg(chGetConv(state), copyCodeBtn.getAttribute('data-copy-code') ?? '')
    if (msg?.code) {
      navigator.clipboard?.writeText(msg.code.code).catch(() => {})
      chShowToast(els, state, `Copied ${msg.code.filename}`)
    }
    return
  }

  const copyFileBtn = target.closest<HTMLElement>('[data-copy-file]')
  if (copyFileBtn) {
    const summary = copyFileBtn.getAttribute('data-copy-file') ?? ''
    navigator.clipboard?.writeText(summary).catch(() => {})
    chShowToast(els, state, 'Copied file summary')
    return
  }

  const lbBtn = target.closest<HTMLElement>('[data-lightbox]')
  if (lbBtn && els.lightbox && els.lbImg) {
    const src = lbBtn.getAttribute('data-lightbox') ?? ''
    const cap = lbBtn.getAttribute('data-caption') ?? ''
    if (src) {
      els.lbImg.src = src
      els.lbImg.hidden = false
      if (els.lbCap) els.lbCap.textContent = cap
      els.lightbox.hidden = false
    }
    return
  }

  const closeModalBtn = target.closest<HTMLElement>('[data-close-modal]')
  if (closeModalBtn) {
    const modal = root.querySelector<HTMLElement>(`#${closeModalBtn.getAttribute('data-close-modal')}`)
    if (modal) modal.hidden = true
    return
  }

  if (target.closest('#ch-huddle-btn')) {
    chToggleHuddle(els, state)
    return
  }

  if (target.closest('#ch-huddle-leave')) {
    chToggleHuddle(els, state, true)
    return
  }

  if (target.closest('#ch-huddle-mute')) {
    state.huddleMuted = !state.huddleMuted
    els.huddleMuteBtn?.setAttribute('aria-pressed', String(state.huddleMuted))
    const label = els.huddleMuteBtn?.querySelector('span')
    if (label) label.textContent = state.huddleMuted ? 'Muted' : 'Mic on'
    return
  }

  if (target.closest('#ch-search-toggle-btn')) {
    if (!els.inSearchBar) return
    const nextShow = els.inSearchBar.hidden
    els.inSearchBar.hidden = !nextShow
    els.searchToggleBtn?.setAttribute('aria-pressed', String(nextShow))
    if (nextShow) {
      els.inSearchInput?.focus()
    } else {
      state.inSearch = ''
      if (els.inSearchInput) els.inSearchInput.value = ''
      chRenderStage(els, state)
    }
    return
  }

  if (target.closest('#ch-insearch-close')) {
    if (els.inSearchBar) els.inSearchBar.hidden = true
    els.searchToggleBtn?.setAttribute('aria-pressed', 'false')
    state.inSearch = ''
    if (els.inSearchInput) els.inSearchInput.value = ''
    chRenderStage(els, state)
    return
  }

  if (target.closest('#ch-density-btn')) {
    state.density = state.density === 'compact' ? 'balanced' : 'compact'
    chSave(state)
    chRenderAll(els, state)
    return
  }

  if (target.closest('#ch-cu-dismiss')) {
    const conv = chGetConv(state)
    conv.unread = 0
    chSave(state)
    chRenderAll(els, state)
    return
  }

  if (target.closest('#ch-send-btn')) {
    chSendMessage(els, state)
    return
  }

  if (target.closest('#ch-draft-cancel')) {
    state.decisionDraft = false
    state.quoteDraft = null
    chRenderStage(els, state)
    return
  }

  if (target.closest('#ch-tool-photo')) {
    chPostPhoto(els, state)
    return
  }

  if (target.closest('#ch-tool-code')) {
    if (!els.composerInput) return
    els.composerInput.value += ' `token` '
    els.composerInput.focus()
    return
  }

  if (target.closest('#ch-tool-decision')) {
    state.decisionDraft = !state.decisionDraft
    chRenderStage(els, state)
    els.composerInput?.focus()
    return
  }

  if (target.closest('#ch-tool-poll')) {
    if (els.pollModal) els.pollModal.hidden = false
    els.pollQ?.focus()
    return
  }

  if (target.closest('#ch-tool-emoji')) {
    state.emojiTargetMsgId = null
    if (els.emojiPop) els.emojiPop.hidden = !els.emojiPop.hidden
    return
  }

  if (target.closest('#ch-thread-send-btn')) {
    chSendThreadReply(els, state)
    return
  }

  if (target.closest('#ch-lb-close') || target === els.lightbox) {
    if (els.lightbox) els.lightbox.hidden = true
    if (els.lbImg) {
      els.lbImg.removeAttribute('src')
      els.lbImg.hidden = true
    }
    return
  }

  if (els.emojiPop && !els.emojiPop.hidden && !target.closest('#ch-emoji-pop') && !target.closest('#ch-tool-emoji')) {
    els.emojiPop.hidden = true
  }
}

export function handleInput(ev: Event): void {
  const rt = getChatRt()
  if (!rt) return
  const { els, state } = rt
  const target = ev.target as HTMLElement | null
  if (!target) return

  if (target === els.navSearch) {
    state.navSearch = els.navSearch?.value ?? ''
    chRenderNav(els, state)
  } else if (target === els.inSearchInput) {
    state.inSearch = els.inSearchInput?.value ?? ''
    chRenderStage(els, state)
  } else if (target === els.composerInput) {
    chAutoGrow(els.composerInput)
    chUpdateSlashMenu(els, state)
  }
}

export function handleChange(ev: Event): void {
  const rt = getChatRt()
  if (!rt) return
  const { els, state } = rt
  if (ev.target === els.myPresenceSelect) {
    state.myPresence = els.myPresenceSelect?.value ?? 'Active'
    chSave(state)
    chRenderNav(els, state)
    chRenderInspector(els, state)
  }
}

export function handleKeydown(ev: Event): void {
  const rt = getChatRt()
  if (!rt) return
  const { els, state } = rt
  const keyEv = ev as KeyboardEvent
  const target = ev.target as HTMLElement | null

  if (target === els.composerInput) {
    if (els.slashPop && !els.slashPop.hidden && state.slashItems.length > 0) {
      if (keyEv.key === 'ArrowDown') {
        keyEv.preventDefault()
        state.slashIdx = (state.slashIdx + 1) % state.slashItems.length
        chUpdateSlashMenu(els, state)
        return
      }
      if (keyEv.key === 'ArrowUp') {
        keyEv.preventDefault()
        state.slashIdx = (state.slashIdx - 1 + state.slashItems.length) % state.slashItems.length
        chUpdateSlashMenu(els, state)
        return
      }
      if (keyEv.key === 'Enter' || keyEv.key === 'Tab') {
        keyEv.preventDefault()
        chApplySlashPick(els, state, state.slashIdx)
        return
      }
    }
    if (keyEv.key === 'Enter' && !keyEv.shiftKey) {
      keyEv.preventDefault()
      chSendMessage(els, state)
    }
    return
  }

  if (target === els.threadInput && keyEv.key === 'Enter' && !keyEv.shiftKey) {
    keyEv.preventDefault()
    chSendThreadReply(els, state)
  }
}

export function handleSubmit(ev: Event): void {
  const rt = getChatRt()
  if (!rt) return
  const { els, state } = rt
  const target = ev.target as HTMLElement | null

  if (target === els.ncForm) {
    ev.preventDefault()
    const slug = chSlug(els.ncName?.value ?? '')
    if (!slug) return
    const newConv: ChatConversation = {
      id: slug,
      kind: 'channel',
      name: slug,
      topic: els.ncTopic?.value.trim() || 'Shared studio channel',
      unread: 0,
      dateLabel: 'Today · December 23',
      messages: [
        {
          id: `m-init-${state.seq++}`,
          authorId: state.payload.currentUserId,
          time: chFormatNow(),
          text: `Opened #${slug} — drop notes, snippets, or decisions here.`,
          reactions: {},
          replies: []
        }
      ]
    }
    state.conversations.unshift(newConv)
    if (els.ncName) els.ncName.value = ''
    if (els.ncTopic) els.ncTopic.value = ''
    if (els.ncModal) els.ncModal.hidden = true
    chSave(state)
    chSwitchConversation(els, state, newConv.id)
    chShowToast(els, state, `Created #${slug}`)
    return
  }

  if (target === els.pollForm) {
    ev.preventDefault()
    const question = els.pollQ?.value.trim() ?? ''
    const optsRaw = (els.pollOpts?.value ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5)
    if (!question || optsRaw.length < 2) return
    const conv = chGetConv(state)
    conv.messages.push({
      id: `m-poll-${state.seq++}`,
      authorId: state.payload.currentUserId,
      time: chFormatNow(),
      text: 'Quick vote:',
      poll: {
        id: `pl-${state.seq++}`,
        question,
        options: optsRaw.map((label) => ({ label, votes: 0 }))
      },
      reactions: {},
      replies: []
    })
    if (els.pollQ) els.pollQ.value = ''
    if (els.pollOpts) els.pollOpts.value = ''
    if (els.pollModal) els.pollModal.hidden = true
    chSave(state)
    chRenderAll(els, state)
    chScrollBottom(els)
  }
}

function bindChatGlobalEvents(els: ChatElements, signal: AbortSignal): void {
  document.addEventListener(
    'keydown',
    (ev) => {
      if (ev.key === 'Escape') {
        if (els.lightbox && !els.lightbox.hidden) {
          els.lightbox.hidden = true
          if (els.lbImg) {
            els.lbImg.removeAttribute('src')
            els.lbImg.hidden = true
          }
          return
        }
        if (els.ncModal && !els.ncModal.hidden) els.ncModal.hidden = true
        if (els.pollModal && !els.pollModal.hidden) els.pollModal.hidden = true
        if (els.emojiPop && !els.emojiPop.hidden) els.emojiPop.hidden = true
        if (els.slashPop && !els.slashPop.hidden) els.slashPop.hidden = true
        chCloseDrawers()
        return
      }
      const tag = (document.activeElement?.tagName ?? '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (ev.key.toLowerCase() === 'f') {
        document.dispatchEvent(new Event('window:toggle-zen'))
      }
    },
    { signal }
  )
}

export function setupChat(event: Event): (() => void) | void {
  const root = event.target as ChatRoot
  const payload = chGetPayload(root)
  if (!payload) return

  const saved = chLoadPersisted()
  const conversations = payload.conversations
  const routeConvId = root.dataset.convId
  const initialConv =
    (routeConvId ? conversations.find((c) => c.id === routeConvId) : undefined) ??
    conversations[0]
  const rawNavFilter = root.dataset.navFilter
  const navFilter: ChatState['navFilter'] =
    rawNavFilter === 'unread' || rawNavFilter === 'mentions' || rawNavFilter === 'saved'
      ? rawNavFilter
      : 'all'
  const rawCtxTab = root.dataset.ctxTab
  const activeCtxTab: ChatState['activeCtxTab'] =
    rawCtxTab === 'decisions' || rawCtxTab === 'files' || rawCtxTab === 'people'
      ? rawCtxTab
      : 'thread'
  const navSearch = root.dataset.navQ ?? ''
  const threadId = root.dataset.threadId ?? ''
  const state: ChatState = {
    payload,
    conversations,
    activeConvId: initialConv?.id ?? 'design-systems',
    activeThreadMsgId: threadId || (initialConv?.messages[0]?.id ?? ''),
    activeCtxTab,
    navFilter,
    navSearch,
    inSearch: '',
    myPresence: saved?.myPresence ?? payload.members[payload.currentUserId]?.presence ?? 'Active',
    density: saved?.density ?? 'balanced',
    decisionDraft: false,
    quoteDraft: null,
    emojiTargetMsgId: null,
    votedPolls: saved?.votedPolls ?? {},
    myReactions: saved?.myReactions ?? {},
    huddleActive: false,
    huddleMuted: false,
    huddleSec: 0,
    huddleTimerId: null,
    toastTimerId: null,
    photoIdx: 0,
    slashIdx: 0,
    slashItems: [],
    seq: 1
  }

  const controller = new AbortController()
  const els = chQueryEls(root)
  const rt: ChatRuntime = { root, els, state }
  root.__chatRt = rt

  bindChatGlobalEvents(els, controller.signal)

  return () => {
    controller.abort()
    if (state.huddleTimerId !== null) window.clearInterval(state.huddleTimerId)
    if (state.toastTimerId !== null) window.clearTimeout(state.toastTimerId)
    if (root.__chatRt === rt) delete root.__chatRt
  }
}
