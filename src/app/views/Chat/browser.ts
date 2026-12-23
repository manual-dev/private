interface MockMessage {
  id: string
  author: string
  avatar: string
  role?: string
  illus?: boolean
  time: string
  text: string
  photo?: string
  caption?: string
}

interface ExtraConversation {
  intro: string
  typing: string
  messages: MockMessage[]
}

interface ConvSnapshot {
  html: string
  typing: string
  lastAuthor: string
}

interface ThreadEntry {
  rootHtml: string
  repliesHtml: string
}

interface PaletteCommand {
  label: string
  meta: string
  run: () => void
}

interface SendMessageOptions {
  customText?: string
  photoUrl?: string
  caption?: string
}

interface ChatElements {
  root: HTMLElement
  channelsPane: HTMLElement | null
  channelList: HTMLElement | null
  channelFilter: HTMLInputElement | null
  sidebarScroll: HTMLElement | null
  channelGlider: HTMLElement | null
  sidebarEmpty: HTMLElement | null
  stagePrefix: HTMLElement | null
  stageTitle: HTMLElement | null
  stageTopic: HTMLElement | null
  messageScroll: HTMLElement | null
  messageStream: HTMLElement | null
  typingLine: HTMLElement | null
  composerInput: HTMLTextAreaElement | null
  attachPhotoBtn: HTMLButtonElement | null
  insertCodeBtn: HTMLButtonElement | null
  insertEmojiBtn: HTMLButtonElement | null
  sendBtn: HTMLButtonElement | null
  contextPane: HTMLElement | null
  ctxThreadView: HTMLElement | null
  ctxMembersView: HTMLElement | null
  threadScroll: HTMLElement | null
  threadRoot: HTMLElement | null
  threadReplyLabel: HTMLElement | null
  threadReplies: HTMLElement | null
  threadInput: HTMLTextAreaElement | null
  threadSendBtn: HTMLButtonElement | null
  panelToggleBtn: HTMLButtonElement | null
  closeCtxBtn: HTMLButtonElement | null
  zenBtn: HTMLButtonElement | null
  emojiPopover: HTMLElement | null
  ncModal: HTMLElement | null
  ncForm: HTMLFormElement | null
  ncName: HTMLInputElement | null
  ncTopic: HTMLInputElement | null
  lightbox: HTMLElement | null
  lbClose: HTMLButtonElement | null
  lbImg: HTMLImageElement | null
  lbCap: HTMLElement | null
  drawerScrim: HTMLElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface ChatState {
  activeConvId: string
  activeThreadMsgId: string
  lastMsgAuthorId: string
  reactTargetMsg: HTMLElement | null
  msgSeq: number
  palIdx: number
  swapTimer: number | null
  snapshots: Record<string, ConvSnapshot>
  conversations: Record<string, ExtraConversation>
  threads: Record<string, ThreadEntry>
}

interface NavigationApi {
  addEventListener: (
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: AddEventListenerOptions | boolean
  ) => void
}

type WindowWithNavigation = Window & {
  navigation?: NavigationApi
}

type PopoverElement = HTMLElement & {
  togglePopover?: () => void
}

const AVATARS = {
  maya: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  daniel:
    'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  hana: 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
  claire:
    'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
  tomas:
    'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
  nina: 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
} as const

const SAMPLE_PHOTO =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82'

const SEED_CONVS: Record<string, ExtraConversation> = {
  general: {
    intro: 'Daily check-ins, team notes, and quick updates.',
    typing: 'Daniel Okafor',
    messages: [
      {
        id: 'g-1',
        author: 'Maya Lin',
        avatar: AVATARS.maya,
        role: 'Design Lead',
        time: '9:30 AM',
        text: 'Morning everyone — posting the final theme previews into #design-systems shortly.'
      },
      {
        id: 'g-2',
        author: 'Tomas Lind',
        avatar: AVATARS.tomas,
        illus: true,
        time: '9:44 AM',
        text: 'Coffee is brewed. Happy to review any PRs before noon.'
      },
      {
        id: 'g-3',
        author: 'Claire Moreau',
        avatar: AVATARS.claire,
        time: '9:51 AM',
        text: 'Running through the mobile drawer layout on Safari right now — smooth so far.'
      }
    ]
  },
  engineering: {
    intro: 'Rendering performance, CSS nesting, and reviews.',
    typing: '',
    messages: [
      {
        id: 'e-1',
        author: 'Daniel Okafor',
        avatar: AVATARS.daniel,
        role: 'Maintainer',
        time: '9:12 AM',
        text: 'Heads up: scoped `scrollbar-width` inside `@supports not selector(::-webkit-scrollbar)` so Chromium renders the rounded pill thumbs cleanly.'
      },
      {
        id: 'e-2',
        author: 'Tomas Lind',
        avatar: AVATARS.tomas,
        illus: true,
        time: '9:20 AM',
        text: 'Verified on Windows Edge and Chrome — arrow buttons are completely gone.'
      }
    ]
  },
  'show-and-tell': {
    intro: 'Work in progress and shipped screenshots.',
    typing: '',
    messages: [
      {
        id: 's-1',
        author: 'Claire Moreau',
        avatar: AVATARS.claire,
        time: 'Yesterday',
        text: 'Quick shot of the daylight Cream theme on my desk setup:',
        photo: SAMPLE_PHOTO,
        caption: 'Cream theme daylight review'
      }
    ]
  },
  critique: {
    intro: 'Honest peer feedback on live screens.',
    typing: '',
    messages: [
      {
        id: 'c-1',
        author: 'Hana Sato',
        avatar: AVATARS.hana,
        illus: true,
        time: '10:05 AM',
        text: 'Four of us are reviewing the new message toolbar spacing — drop screenshots anytime.'
      }
    ]
  },
  'dm-maya': {
    intro: 'Direct conversation with Maya Lin.',
    typing: '',
    messages: [
      {
        id: 'dm1-1',
        author: 'Maya Lin',
        avatar: AVATARS.maya,
        time: '10:08 AM',
        text: 'Just sent the updated Espresso and Cream hex tokens over — let me know which dark default feels best.'
      }
    ]
  },
  'dm-claire': {
    intro: 'Direct conversation with Claire Moreau.',
    typing: 'Claire Moreau',
    messages: [
      {
        id: 'dm2-1',
        author: 'Claire Moreau',
        avatar: AVATARS.claire,
        time: '9:55 AM',
        text: 'Comparing Pure White vs Porcelain for docs mode right now.'
      }
    ]
  },
  'dm-daniel': {
    intro: 'Direct conversation with Daniel Okafor.',
    typing: '',
    messages: [
      {
        id: 'dm3-1',
        author: 'Daniel Okafor',
        avatar: AVATARS.daniel,
        time: '10:25 AM',
        text: 'Scrollbars look super sharp now across every pane.'
      }
    ]
  },
  'dm-hana': {
    intro: 'Direct conversation with Hana Sato.',
    typing: '',
    messages: [
      {
        id: 'dm4-1',
        author: 'Hana Sato',
        avatar: AVATARS.hana,
        illus: true,
        time: 'Yesterday',
        text: 'Pushed the matching light code wells — huge difference in Cream and Sage.'
      }
    ]
  }
}

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const ESCAPE_HTML_RE = /[&<>"']/g
const CODE_RE = /`([^`]+)`/g
const BOLD_RE = /\*\*([^*]+)\*\*/g
const ITALIC_RE = /\*([^*]+)\*/g
const NEWLINE_RE = /\n/g
const CSS_TOKEN_RE =
  /(@[a-z-]+)|(--[a-z0-9-]+|[a-z-]+(?=\s*:))|\b(calc|var|none|auto|grid|rgba)\b/gi
const SLUG_NON_ALNUM_RE = /[^a-z0-9-]+/g
const SLUG_EDGE_DASH_RE = /^-+|-+$/g

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '').replace(
    ESCAPE_HTML_RE,
    (ch) => ESCAPE_MAP[ch] ?? ch
  )
}

function formatMsg(raw: string): string {
  return escapeHtml(raw)
    .replace(CODE_RE, '<code>$1</code>')
    .replace(BOLD_RE, '<strong>$1</strong>')
    .replace(ITALIC_RE, '<em>$1</em>')
    .replace(NEWLINE_RE, '<br />')
}

function highlightCss(codeEl: HTMLElement): void {
  if (codeEl.dataset.hl === 'true') {
    return
  }

  codeEl.dataset.hl = 'true'
  const src = codeEl.textContent ?? ''
  let out = ''
  let last = 0
  CSS_TOKEN_RE.lastIndex = 0
  let match = CSS_TOKEN_RE.exec(src)

  while (match !== null) {
    out = `${out}${escapeHtml(src.slice(last, match.index))}`

    if (match[1]) {
      out = `${out}<span class="tk-at">${escapeHtml(match[1])}</span>`
    } else if (match[2]) {
      out = `${out}<span class="tk-prop">${escapeHtml(match[2])}</span>`
    } else if (match[3]) {
      out = `${out}<span class="tk-val">${escapeHtml(match[3])}</span>`
    }

    last = CSS_TOKEN_RE.lastIndex
    match = CSS_TOKEN_RE.exec(src)
  }

  out = `${out}${escapeHtml(src.slice(last))}`
  codeEl.innerHTML = out
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit'
  })
}

function emitToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function buildToolbarHtml(msgId: string): string {
  const id = escapeHtml(msgId)
  return `<div class="msg-toolbar" aria-label="Message actions"><button type="button" data-action="quick-react" title="React" aria-label="React">☺</button><button type="button" data-open-thread="${id}" title="Reply in thread" aria-label="Reply in thread"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button><button type="button" data-action="copy-msg" title="Copy text" aria-label="Copy message"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div>`
}

function buildMsgHtml(m: MockMessage): string {
  const role = m.role
    ? `<span class="role-tag subtle">${escapeHtml(m.role)}</span>`
    : ''
  const photo = m.photo
    ? `<div class="media-grid"><button type="button" class="media-tile" data-lightbox="${escapeHtml(m.photo)}" data-caption="${escapeHtml(m.caption ?? '')}"><img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.caption ?? '')}" loading="lazy" /></button></div>`
    : ''
  const cls = m.illus ? 'avatar is-illus' : 'avatar'
  return `<article class="msg" data-msg-id="${escapeHtml(m.id)}" data-author-id="${escapeHtml(m.author)}"><div class="msg-gutter"><img src="${escapeHtml(m.avatar)}" alt="${escapeHtml(m.author)}" class="${cls}" /></div><div class="msg-body"><header class="msg-head"><strong>${escapeHtml(m.author)}</strong>${role}<time>${escapeHtml(m.time)}</time></header><p class="msg-text">${formatMsg(m.text)}</p>${photo}</div>${buildToolbarHtml(m.id)}</article>`
}

function cloneConversations(): Record<string, ExtraConversation> {
  const out: Record<string, ExtraConversation> = {}

  for (const [id, conv] of Object.entries(SEED_CONVS)) {
    out[id] = {
      intro: conv.intro,
      typing: conv.typing,
      messages: conv.messages.map((m) => ({ ...m }))
    }
  }

  return out
}

function cleanupIfDetached(
  root: HTMLElement,
  state: ChatState,
  controller: AbortController,
  resizeObserver: ResizeObserver | null
): boolean {
  if (root.isConnected) {
    return false
  }

  if (state.swapTimer !== null) {
    window.clearTimeout(state.swapTimer)
    state.swapTimer = null
  }

  resizeObserver?.disconnect()
  controller.abort()
  return true
}

function moveGlider(els: ChatElements, state: ChatState): void {
  const glider = els.channelGlider

  if (!glider) {
    return
  }

  const activeRow = els.root.querySelector<HTMLElement>(
    `.conv-row[data-conv-id="${state.activeConvId}"]`
  )

  if (!activeRow || activeRow.hidden || activeRow.offsetHeight === 0) {
    glider.style.opacity = '0'
    return
  }

  glider.style.opacity = '1'
  glider.style.transform = `translate3d(0, ${activeRow.offsetTop}px, 0)`
  glider.style.height = `${activeRow.offsetHeight}px`
}

function scrollToBottom(els: ChatElements, smooth: boolean): void {
  els.messageScroll?.scrollTo({
    top: els.messageScroll.scrollHeight,
    behavior: smooth ? 'smooth' : 'instant'
  })
}

function syncComposerPlaceholder(
  els: ChatElements,
  kind: string,
  label: string
): void {
  if (!els.composerInput) {
    return
  }

  els.composerInput.placeholder =
    kind === 'dm' ? `Message ${label}…` : `Message #${label}…`
}

function syncTyping(els: ChatElements, name: string): void {
  if (!els.typingLine) {
    return
  }

  if (!name) {
    els.typingLine.style.visibility = 'hidden'
    return
  }

  els.typingLine.style.visibility = 'visible'
  els.typingLine.innerHTML = `<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>${escapeHtml(name)}</strong> is typing…</span>`
}

function closeDrawers(els: ChatElements): void {
  if (els.channelsPane) {
    delete els.channelsPane.dataset.open
  }

  if (els.contextPane) {
    delete els.contextPane.dataset.drawer
  }

  if (els.drawerScrim) {
    els.drawerScrim.hidden = true
  }
}

function openSidebar(els: ChatElements): void {
  if (els.channelsPane) {
    els.channelsPane.dataset.open = 'true'
  }

  if (els.drawerScrim) {
    els.drawerScrim.hidden = false
  }
}

function openConversation(
  els: ChatElements,
  state: ChatState,
  convId: string
): void {
  const row = els.root.querySelector<HTMLElement>(
    `.conv-row[data-conv-id="${convId}"]`
  )

  if (!row || !els.messageStream) {
    return
  }

  if (convId === state.activeConvId) {
    closeDrawers(els)
    return
  }

  state.snapshots[state.activeConvId] = {
    html: els.messageStream.innerHTML,
    typing: els.typingLine?.querySelector('strong')?.textContent ?? '',
    lastAuthor: state.lastMsgAuthorId
  }
  state.activeConvId = convId

  const kind = row.dataset.kind ?? 'channel'
  const label = row.dataset.label ?? convId
  const topic = row.dataset.topic ?? ''

  els.root.querySelectorAll<HTMLElement>('.conv-row').forEach((r) => {
    if (r.dataset.convId === convId) {
      r.dataset.active = 'true'
      r.dataset.unread = '0'
      r.querySelector('.unread-badge')?.remove()
    } else {
      delete r.dataset.active
    }
  })

  moveGlider(els, state)

  if (els.stagePrefix) {
    els.stagePrefix.textContent = kind === 'dm' ? '@' : '#'
  }

  if (els.stageTitle) {
    els.stageTitle.textContent = label
  }

  if (els.stageTopic) {
    els.stageTopic.textContent = topic
  }

  syncComposerPlaceholder(els, kind, label)

  if (state.swapTimer !== null) {
    window.clearTimeout(state.swapTimer)
    state.swapTimer = null
  }

  els.messageStream.dataset.swapping = 'true'
  state.swapTimer = window.setTimeout(() => {
    state.swapTimer = null

    if (!els.root.isConnected || !els.messageStream) {
      return
    }

    const snap = state.snapshots[convId]

    if (snap) {
      els.messageStream.innerHTML = snap.html
      syncTyping(els, snap.typing)
      state.lastMsgAuthorId = snap.lastAuthor
    } else {
      const data = state.conversations[convId] ?? {
        intro: topic,
        typing: '',
        messages: []
      }
      const mark = kind === 'dm' ? '@' : '#'
      const title = kind === 'dm' ? label : `#${label}`
      els.messageStream.innerHTML = `<div class="channel-intro"><span class="ci-mark">${mark}</span><div><strong>Welcome to ${escapeHtml(title)}</strong><p>${escapeHtml(data.intro)}</p></div></div><div class="date-rule"><span>Today · December 20</span></div>${data.messages.map(buildMsgHtml).join('')}`
      syncTyping(els, data.typing)
      state.lastMsgAuthorId =
        data.messages.length > 0
          ? data.messages[data.messages.length - 1].author
          : ''
    }

    els.messageStream
      .querySelectorAll<HTMLElement>('pre code')
      .forEach(highlightCss)
    delete els.messageStream.dataset.swapping
    scrollToBottom(els, false)
  }, 110)

  closeDrawers(els)
}

function sendMessage(
  els: ChatElements,
  state: ChatState,
  options: SendMessageOptions = {}
): void {
  if (!els.messageStream) {
    return
  }

  const { customText, photoUrl, caption } = options
  const raw =
    typeof customText === 'string'
      ? customText
      : (els.composerInput?.value ?? '').trim()

  if (!raw && !photoUrl) {
    return
  }

  const isGrouped = state.lastMsgAuthorId === 'nina' && !photoUrl
  state.msgSeq += 1
  const id = `m-${state.msgSeq}`
  const time = nowTime()
  const photoHtml = photoUrl
    ? `<div class="media-grid"><button type="button" class="media-tile" data-lightbox="${escapeHtml(photoUrl)}" data-caption="${escapeHtml(caption ?? 'Shared photo')}"><img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(caption ?? 'Shared photo')}" /></button></div>`
    : ''
  const textHtml = raw ? `<p class="msg-text">${formatMsg(raw)}</p>` : ''

  const art = document.createElement('article')
  art.className = isGrouped ? 'msg is-grouped' : 'msg'
  art.dataset.msgId = id
  art.dataset.authorId = 'nina'
  art.innerHTML = isGrouped
    ? `<div class="msg-gutter"><time class="group-time">${escapeHtml(time)}</time></div><div class="msg-body">${textHtml}${photoHtml}</div>${buildToolbarHtml(id)}`
    : `<div class="msg-gutter"><div class="av-wrap"><img src="${AVATARS.nina}" alt="Nina Alvarez" class="avatar" /><span class="dot-online sm" aria-hidden="true"></span></div></div><div class="msg-body"><header class="msg-head"><strong>Nina Alvarez</strong><span class="role-tag">Product</span><time>${escapeHtml(time)}</time></header>${textHtml}${photoHtml}</div>${buildToolbarHtml(id)}`

  els.messageStream.appendChild(art)
  state.lastMsgAuthorId = 'nina'

  if (typeof customText !== 'string' && els.composerInput) {
    els.composerInput.value = ''
    els.composerInput.style.height = ''
  }

  scrollToBottom(els, true)
}

function switchCtxTab(els: ChatElements, tab: string): void {
  els.root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) => {
    if (b.dataset.ctxTab === tab) {
      b.dataset.active = 'true'
    } else {
      delete b.dataset.active
    }
  })

  if (els.ctxThreadView) {
    els.ctxThreadView.hidden = tab !== 'thread'
  }

  if (els.ctxMembersView) {
    els.ctxMembersView.hidden = tab !== 'members'
  }
}

function openContextPanel(els: ChatElements, tab = 'thread'): void {
  switchCtxTab(els, tab)

  if (window.innerWidth <= 1180) {
    if (els.contextPane) {
      els.contextPane.dataset.drawer = 'true'
    }

    if (els.drawerScrim) {
      els.drawerScrim.hidden = false
    }
  } else {
    els.root.dataset.panel = 'open'
    els.panelToggleBtn?.setAttribute('aria-pressed', 'true')
  }
}

function closeContextPanel(els: ChatElements): void {
  if (window.innerWidth <= 1180) {
    if (els.contextPane) {
      delete els.contextPane.dataset.drawer
    }

    if (!els.channelsPane?.dataset.open && els.drawerScrim) {
      els.drawerScrim.hidden = true
    }
  } else {
    els.root.dataset.panel = 'closed'
    els.panelToggleBtn?.setAttribute('aria-pressed', 'false')
  }
}

function toggleContextPanel(els: ChatElements): void {
  if (window.innerWidth <= 1180) {
    if (els.contextPane?.dataset.drawer === 'true') {
      closeContextPanel(els)
    } else {
      openContextPanel(els, 'thread')
    }
  } else if (els.root.dataset.panel === 'closed') {
    openContextPanel(els, 'thread')
  } else {
    closeContextPanel(els)
  }
}

function openThreadForMsg(
  els: ChatElements,
  state: ChatState,
  msgId: string
): void {
  if (!els.messageStream || !els.threadRoot || !els.threadReplies) {
    return
  }

  state.threads[state.activeThreadMsgId] = {
    rootHtml: els.threadRoot.innerHTML,
    repliesHtml: els.threadReplies.innerHTML
  }
  state.activeThreadMsgId = msgId

  const msgEl = els.messageStream.querySelector<HTMLElement>(
    `.msg[data-msg-id="${msgId}"]`
  )
  els.messageStream.querySelectorAll<HTMLElement>('.msg').forEach((m) => {
    delete m.dataset.threadActive
  })

  if (msgEl) {
    msgEl.dataset.threadActive = 'true'
  }

  const stored = state.threads[msgId]

  if (stored) {
    els.threadRoot.innerHTML = stored.rootHtml
    els.threadReplies.innerHTML = stored.repliesHtml
  } else if (msgEl) {
    const author =
      msgEl.querySelector('.msg-head strong')?.textContent ?? 'Member'
    const time =
      msgEl.querySelector('.msg-head time')?.textContent ?? 'Today'
    const av =
      msgEl.querySelector('.msg-gutter img')?.getAttribute('src') ??
      AVATARS.maya
    const text = msgEl.querySelector('.msg-text')?.textContent ?? ''
    els.threadRoot.innerHTML = `<div class="tr-head"><img src="${escapeHtml(av)}" alt="" class="avatar xs" /><div><strong>${escapeHtml(author)}</strong><time>${escapeHtml(time)}</time></div></div><p>${escapeHtml(text)}</p>`
    els.threadReplies.innerHTML = ''
  }

  const count = els.threadReplies.querySelectorAll('.t-reply').length

  if (els.threadReplyLabel) {
    els.threadReplyLabel.textContent = `${count} ${count === 1 ? 'reply' : 'replies'}`
  }

  openContextPanel(els, 'thread')
  els.threadScroll?.scrollTo({
    top: els.threadScroll.scrollHeight,
    behavior: 'instant'
  })
  els.threadInput?.focus()
}

function postThreadReply(els: ChatElements, state: ChatState): void {
  if (
    !els.threadInput ||
    !els.threadReplies ||
    !els.threadRoot ||
    !els.messageStream
  ) {
    return
  }

  const raw = els.threadInput.value.trim()

  if (!raw) {
    return
  }

  const item = document.createElement('div')
  item.className = 't-reply'
  item.innerHTML = `<img src="${AVATARS.nina}" alt="" class="avatar xs" /><div><div class="t-r-head"><strong>Nina Alvarez</strong><time>${escapeHtml(nowTime())}</time></div><p>${formatMsg(raw)}</p></div>`
  els.threadReplies.appendChild(item)
  els.threadInput.value = ''

  const count = els.threadReplies.querySelectorAll('.t-reply').length
  const label = `${count} ${count === 1 ? 'reply' : 'replies'}`

  if (els.threadReplyLabel) {
    els.threadReplyLabel.textContent = label
  }

  const pillCount = els.messageStream.querySelector(
    `[data-thread-count="${state.activeThreadMsgId}"]`
  )

  if (pillCount) {
    pillCount.textContent = label
  } else {
    const msgBody = els.messageStream.querySelector(
      `.msg[data-msg-id="${state.activeThreadMsgId}"] .msg-body`
    )

    if (msgBody) {
      const pill = document.createElement('button')
      pill.type = 'button'
      pill.className = 'thread-pill'
      pill.dataset.openThread = state.activeThreadMsgId
      pill.innerHTML = `<span class="tp-avs"><img src="${AVATARS.nina}" alt="" /></span><span class="tp-count" data-thread-count="${escapeHtml(state.activeThreadMsgId)}">${label}</span><span class="tp-last">Just now</span><span class="tp-open">Open thread →</span>`
      msgBody.appendChild(pill)
    }
  }

  state.threads[state.activeThreadMsgId] = {
    rootHtml: els.threadRoot.innerHTML,
    repliesHtml: els.threadReplies.innerHTML
  }
  els.threadScroll?.scrollTo({
    top: els.threadScroll.scrollHeight,
    behavior: 'smooth'
  })
}

function closeEmoji(els: ChatElements, state: ChatState): void {
  if (els.emojiPopover) {
    els.emojiPopover.hidden = true
  }

  state.reactTargetMsg = null
}

function openEmoji(
  els: ChatElements,
  state: ChatState,
  triggerBtn: HTMLElement,
  msgEl: HTMLElement | null
): void {
  if (!els.emojiPopover || !msgEl) {
    return
  }

  state.reactTargetMsg = msgEl
  const rect = triggerBtn.getBoundingClientRect()
  els.emojiPopover.hidden = false
  const left = Math.min(window.innerWidth - 220, Math.max(12, rect.left - 80))
  const top = Math.max(12, rect.top - 48)
  els.emojiPopover.style.left = `${left}px`
  els.emojiPopover.style.top = `${top}px`
}

function openLightbox(
  els: ChatElements,
  src: string,
  caption: string
): void {
  if (!els.lightbox || !els.lbImg) {
    return
  }

  els.lbImg.src = src
  els.lbImg.alt = caption

  if (els.lbCap) {
    els.lbCap.textContent = caption
  }

  els.lightbox.hidden = false
}

function closeLightbox(els: ChatElements): void {
  if (els.lightbox) {
    els.lightbox.hidden = true
  }
}

function toggleZen(
  els: ChatElements,
  state: ChatState,
  force?: boolean
): void {
  const next =
    typeof force === 'boolean' ? force : els.root.dataset.zen !== 'true'
  els.root.dataset.zen = String(next)
  els.zenBtn?.setAttribute('aria-pressed', String(next))
  emitToast(next ? 'Focus mode on (F to exit)' : 'Focus mode off')
  requestAnimationFrame(() => moveGlider(els, state))
}

function openNewChannel(els: ChatElements, state: ChatState): void {
  closeEmoji(els, state)

  if (!els.ncModal) {
    return
  }

  els.ncModal.hidden = false

  if (els.ncName) {
    els.ncName.value = ''
    els.ncName.focus()
  }

  if (els.ncTopic) {
    els.ncTopic.value = ''
  }
}

function closeNewChannel(els: ChatElements): void {
  if (els.ncModal) {
    els.ncModal.hidden = true
  }
}

function openThemePicker(): void {
  const panel = document.getElementById('tp-panel') as PopoverElement | null

  if (panel && typeof panel.togglePopover === 'function') {
    panel.togglePopover()
  }
}

function getCommands(
  els: ChatElements,
  state: ChatState
): PaletteCommand[] {
  const convCmds: PaletteCommand[] = Array.from(
    els.root.querySelectorAll<HTMLElement>('.conv-row')
  ).map((row) => ({
    label: `${row.dataset.kind === 'dm' ? '@' : '#'}${row.dataset.label ?? ''}`,
    meta: row.dataset.kind === 'dm' ? 'Direct' : 'Channel',
    run: () => openConversation(els, state, row.dataset.convId ?? '')
  }))

  return [
    ...convCmds,
    {
      label: 'Create channel',
      meta: 'N',
      run: () => openNewChannel(els, state)
    },
    {
      label:
        els.root.dataset.zen === 'true' ? 'Exit focus mode' : 'Focus mode',
      meta: 'F',
      run: () => toggleZen(els, state)
    },
    {
      label: 'Toggle thread panel',
      meta: 'Panel',
      run: () => toggleContextPanel(els)
    },
    {
      label: 'Play / Pause audio',
      meta: 'Player',
      run: () => {
        document.dispatchEvent(new CustomEvent('player:toggle'))
      }
    },
    {
      label: 'Next track',
      meta: 'Audio',
      run: () => {
        document.dispatchEvent(new CustomEvent('player:next'))
      }
    },
    {
      label: 'Appearance & themes',
      meta: 'Theme',
      run: openThemePicker
    }
  ]
}

function closePalette(els: ChatElements): void {
  if (els.palette) {
    els.palette.hidden = true
  }
}

function renderPalette(els: ChatElements, state: ChatState): void {
  if (!els.palList) {
    return
  }

  const q = (els.palInput?.value ?? '').trim().toLowerCase()
  const filtered = getCommands(els, state).filter(
    (c) => !q || c.label.toLowerCase().includes(q)
  )
  state.palIdx = Math.min(state.palIdx, Math.max(0, filtered.length - 1))
  els.palList.innerHTML = ''

  filtered.forEach((cmd, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'pal-item'

    if (i === state.palIdx) {
      b.dataset.selected = 'true'
    }

    b.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    b.addEventListener('click', () => {
      closePalette(els)
      cmd.run()
    })
    els.palList?.appendChild(b)
  })
}

function openPalette(els: ChatElements, state: ChatState): void {
  closeEmoji(els, state)

  if (!els.palette) {
    return
  }

  els.palette.hidden = false

  if (els.palInput) {
    els.palInput.value = ''
  }

  state.palIdx = 0
  renderPalette(els, state)
  els.palInput?.focus()
}

function stepConv(els: ChatElements, state: ChatState, delta: number): void {
  const visible = Array.from(
    els.root.querySelectorAll<HTMLElement>('.conv-row')
  ).filter((r) => !r.hidden)

  if (visible.length === 0) {
    return
  }

  const idx = visible.findIndex(
    (r) => r.dataset.convId === state.activeConvId
  )
  const target = visible[(idx + delta + visible.length) % visible.length]

  if (target?.dataset.convId) {
    openConversation(els, state, target.dataset.convId)
  }
}

function handleMessageStreamClick(
  els: ChatElements,
  state: ChatState,
  event: Event
): void {
  const target = event.target as HTMLElement | null

  if (!target) {
    return
  }

  const lbBtn = target.closest<HTMLElement>('[data-lightbox]')

  if (lbBtn) {
    openLightbox(
      els,
      lbBtn.dataset.lightbox ?? '',
      lbBtn.dataset.caption ?? ''
    )
    return
  }

  const openTh = target.closest<HTMLElement>('[data-open-thread]')

  if (openTh?.dataset.openThread) {
    openThreadForMsg(els, state, openTh.dataset.openThread)
    return
  }

  const rxBtn = target.closest<HTMLElement>('.rx-pill')

  if (rxBtn) {
    const pressed = rxBtn.getAttribute('aria-pressed') === 'true'
    rxBtn.setAttribute('aria-pressed', String(!pressed))
    const num = rxBtn.querySelector('span')

    if (num) {
      num.textContent = String(Number(num.textContent) + (pressed ? -1 : 1))
    }

    return
  }

  const quickReact = target.closest<HTMLElement>(
    '[data-action="quick-react"]'
  )

  if (quickReact) {
    event.stopPropagation()
    openEmoji(els, state, quickReact, quickReact.closest<HTMLElement>('.msg'))
    return
  }

  const copyCode = target.closest<HTMLElement>('.copy-code-btn')

  if (copyCode) {
    const code =
      copyCode.closest('.code-wrap')?.querySelector('code')?.textContent ?? ''
    navigator.clipboard?.writeText(code).catch(() => undefined)
    copyCode.textContent = 'Copied'
    window.setTimeout(() => {
      if (copyCode.isConnected) {
        copyCode.textContent = 'Copy'
      }
    }, 1400)
    return
  }

  const copyMsg = target.closest<HTMLElement>('[data-action="copy-msg"]')

  if (copyMsg) {
    const txt =
      copyMsg.closest('.msg')?.querySelector('.msg-text')?.textContent ?? ''
    navigator.clipboard?.writeText(txt).catch(() => undefined)
    emitToast('Message copied')
    return
  }

  const copyFile = target.closest<HTMLElement>('[data-action="copy-file"]')

  if (copyFile) {
    event.preventDefault()
    emitToast('tempo-themes-v3.css — ready')
  }
}

function handleEmojiClick(
  els: ChatElements,
  state: ChatState,
  event: Event
): void {
  event.stopPropagation()
  const target = event.target as HTMLElement | null
  const btn = target?.closest<HTMLElement>('[data-emoji]')

  if (!btn || !state.reactTargetMsg) {
    return
  }

  const em = btn.dataset.emoji ?? ''
  const body = state.reactTargetMsg.querySelector('.msg-body')

  if (!body || !em) {
    return
  }

  let row = body.querySelector('.msg-reactions')

  if (!row) {
    row = document.createElement('div')
    row.className = 'msg-reactions'
    row.innerHTML =
      '<button type="button" class="rx-add" data-action="quick-react" aria-label="Add reaction">+</button>'
    body.appendChild(row)
  }

  const existing = Array.from(row.querySelectorAll<HTMLElement>('.rx-pill')).find(
    (p) => (p.textContent ?? '').trim().startsWith(em)
  )

  if (existing) {
    existing.click()
  } else {
    const pill = document.createElement('button')
    pill.type = 'button'
    pill.className = 'rx-pill'
    pill.setAttribute('aria-pressed', 'true')
    pill.innerHTML = `${escapeHtml(em)} <span>1</span>`
    row.insertBefore(pill, row.querySelector('.rx-add'))
  }

  closeEmoji(els, state)
}

function handleNewChannelSubmit(
  els: ChatElements,
  state: ChatState,
  event: Event
): void {
  event.preventDefault()
  const raw = (els.ncName?.value ?? '')
    .trim()
    .toLowerCase()
    .replace(SLUG_NON_ALNUM_RE, '-')
    .replace(SLUG_EDGE_DASH_RE, '')

  if (!raw) {
    return
  }

  const topic =
    (els.ncTopic?.value ?? '').trim() || `Discussions inside #${raw}`
  const id = `ch-${raw}-${Date.now()}`

  state.conversations[id] = { intro: topic, typing: '', messages: [] }
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'conv-row'
  btn.dataset.convId = id
  btn.dataset.kind = 'channel'
  btn.dataset.label = raw
  btn.dataset.topic = topic
  btn.dataset.unread = '0'
  btn.innerHTML = `<span class="conv-hash" aria-hidden="true">#</span><span class="conv-name">${escapeHtml(raw)}</span>`
  els.channelList?.appendChild(btn)

  closeNewChannel(els)
  openConversation(els, state, id)
  emitToast(`Created #${raw}`)
}

function collectElements(root: HTMLElement): ChatElements {
  return {
    root,
    channelsPane: root.querySelector<HTMLElement>('#ch-channels-pane'),
    channelList: root.querySelector<HTMLElement>('#ch-channel-list'),
    channelFilter: root.querySelector<HTMLInputElement>('#ch-channel-filter'),
    sidebarScroll: root.querySelector<HTMLElement>('#ch-sidebar-scroll'),
    channelGlider: root.querySelector<HTMLElement>('#ch-channel-glider'),
    sidebarEmpty: root.querySelector<HTMLElement>('#ch-sidebar-empty'),
    stagePrefix: root.querySelector<HTMLElement>('#ch-stage-prefix'),
    stageTitle: root.querySelector<HTMLElement>('#ch-stage-title'),
    stageTopic: root.querySelector<HTMLElement>('#ch-stage-topic'),
    messageScroll: root.querySelector<HTMLElement>('#ch-message-scroll'),
    messageStream: root.querySelector<HTMLElement>('#ch-message-stream'),
    typingLine: root.querySelector<HTMLElement>('#ch-typing-line'),
    composerInput: root.querySelector<HTMLTextAreaElement>('#ch-composer-input'),
    attachPhotoBtn: root.querySelector<HTMLButtonElement>(
      '#ch-attach-photo-btn'
    ),
    insertCodeBtn: root.querySelector<HTMLButtonElement>('#ch-insert-code-btn'),
    insertEmojiBtn: root.querySelector<HTMLButtonElement>(
      '#ch-insert-emoji-btn'
    ),
    sendBtn: root.querySelector<HTMLButtonElement>('#ch-send-btn'),
    contextPane: root.querySelector<HTMLElement>('#ch-context-pane'),
    ctxThreadView: root.querySelector<HTMLElement>('#ch-ctx-thread-view'),
    ctxMembersView: root.querySelector<HTMLElement>('#ch-ctx-members-view'),
    threadScroll: root.querySelector<HTMLElement>('#ch-thread-scroll'),
    threadRoot: root.querySelector<HTMLElement>('#ch-thread-root'),
    threadReplyLabel: root.querySelector<HTMLElement>(
      '#ch-thread-reply-label'
    ),
    threadReplies: root.querySelector<HTMLElement>('#ch-thread-replies'),
    threadInput: root.querySelector<HTMLTextAreaElement>('#ch-thread-input'),
    threadSendBtn: root.querySelector<HTMLButtonElement>('#ch-thread-send-btn'),
    panelToggleBtn: root.querySelector<HTMLButtonElement>(
      '#ch-panel-toggle-btn'
    ),
    closeCtxBtn: root.querySelector<HTMLButtonElement>('#ch-close-ctx-btn'),
    zenBtn: root.querySelector<HTMLButtonElement>('#ch-zen-btn'),
    emojiPopover: root.querySelector<HTMLElement>('#ch-emoji-popover'),
    ncModal: root.querySelector<HTMLElement>('#ch-new-channel-modal'),
    ncForm: root.querySelector<HTMLFormElement>('#ch-new-channel-form'),
    ncName: root.querySelector<HTMLInputElement>('#ch-nc-name'),
    ncTopic: root.querySelector<HTMLInputElement>('#ch-nc-topic'),
    lightbox: root.querySelector<HTMLElement>('#ch-lightbox'),
    lbClose: root.querySelector<HTMLButtonElement>('#ch-lb-close'),
    lbImg: root.querySelector<HTMLImageElement>('#ch-lb-img'),
    lbCap: root.querySelector<HTMLElement>('#ch-lb-cap'),
    drawerScrim: root.querySelector<HTMLElement>('#ch-drawer-scrim'),
    palette: root.querySelector<HTMLElement>('#ch-palette'),
    palInput: root.querySelector<HTMLInputElement>('#ch-palette-input'),
    palList: root.querySelector<HTMLElement>('#ch-palette-list')
  }
}

function initChat(): void {
  const root = document.getElementById('chat')

  if (!root || root.dataset.wired === 'true') {
    return
  }

  root.dataset.wired = 'true'
  const els = collectElements(root)
  const controller = new AbortController()
  const { signal } = controller
  const state: ChatState = {
    activeConvId: 'design-systems',
    activeThreadMsgId: 'm-1',
    lastMsgAuthorId: 'tomas',
    reactTargetMsg: null,
    msgSeq: 100,
    palIdx: 0,
    swapTimer: null,
    snapshots: {
      'design-systems': {
        html: els.messageStream?.innerHTML ?? '',
        typing: 'Claire Moreau',
        lastAuthor: 'tomas'
      }
    },
    conversations: cloneConversations(),
    threads: {
      'm-1': {
        rootHtml: els.threadRoot?.innerHTML ?? '',
        repliesHtml: els.threadReplies?.innerHTML ?? ''
      }
    }
  }

  const resizeObserver =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          if (root.isConnected) {
            moveGlider(els, state)
          }
        })
      : null

  if (els.sidebarScroll && resizeObserver) {
    resizeObserver.observe(els.sidebarScroll)
  }

  if (resizeObserver) {
    resizeObserver.observe(root)
  }

  root.querySelectorAll<HTMLElement>('pre code').forEach(highlightCss)

  els.sendBtn?.addEventListener(
    'click',
    () => sendMessage(els, state),
    { signal }
  )
  els.composerInput?.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendMessage(els, state)
      }
    },
    { signal }
  )
  els.composerInput?.addEventListener(
    'input',
    () => {
      if (!els.composerInput) {
        return
      }

      els.composerInput.style.height = 'auto'
      els.composerInput.style.height = `${Math.min(132, els.composerInput.scrollHeight)}px`
    },
    { signal }
  )
  els.attachPhotoBtn?.addEventListener(
    'click',
    () => {
      sendMessage(els, state, {
        customText: 'Sharing a quick desk check on the current theme:',
        photoUrl: SAMPLE_PHOTO,
        caption: 'Workspace check'
      })
      emitToast('Photo shared')
    },
    { signal }
  )
  els.insertCodeBtn?.addEventListener(
    'click',
    () => {
      if (!els.composerInput) {
        return
      }

      els.composerInput.value = `${els.composerInput.value}${els.composerInput.value ? ' `var(--accent)`' : '`var(--accent)`'}`
      els.composerInput.focus()
    },
    { signal }
  )
  els.insertEmojiBtn?.addEventListener(
    'click',
    () => {
      if (!els.composerInput) {
        return
      }

      els.composerInput.value = `${els.composerInput.value} ☕`
      els.composerInput.focus()
    },
    { signal }
  )

  els.threadSendBtn?.addEventListener(
    'click',
    () => postThreadReply(els, state),
    { signal }
  )
  els.threadInput?.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        postThreadReply(els, state)
      }
    },
    { signal }
  )
  root.querySelectorAll<HTMLElement>('[data-ctx-tab]').forEach((b) => {
    b.addEventListener(
      'click',
      () => switchCtxTab(els, b.dataset.ctxTab ?? 'thread'),
      { signal }
    )
  })
  els.panelToggleBtn?.addEventListener(
    'click',
    () => toggleContextPanel(els),
    { signal }
  )
  els.closeCtxBtn?.addEventListener(
    'click',
    () => closeContextPanel(els),
    { signal }
  )

  els.emojiPopover?.addEventListener(
    'click',
    (e) => handleEmojiClick(els, state, e),
    { signal }
  )
  els.messageStream?.addEventListener(
    'click',
    (e) => handleMessageStreamClick(els, state, e),
    { signal }
  )
  els.threadReplies?.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null
      const lbBtn = target?.closest<HTMLElement>('[data-lightbox]')

      if (lbBtn) {
        openLightbox(
          els,
          lbBtn.dataset.lightbox ?? '',
          lbBtn.dataset.caption ?? ''
        )
      }
    },
    { signal }
  )

  els.lbClose?.addEventListener('click', () => closeLightbox(els), { signal })
  els.lightbox?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.lightbox) {
        closeLightbox(els)
      }
    },
    { signal }
  )

  els.sidebarScroll?.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null
      const row = target?.closest<HTMLElement>('.conv-row')

      if (row?.dataset.convId) {
        openConversation(els, state, row.dataset.convId)
      }
    },
    { signal }
  )

  els.channelFilter?.addEventListener(
    'input',
    () => {
      const q = (els.channelFilter?.value ?? '').trim().toLowerCase()
      let visible = 0
      root.querySelectorAll<HTMLElement>('.conv-row').forEach((r) => {
        const label = (r.dataset.label ?? '').toLowerCase()
        const topic = (r.dataset.topic ?? '').toLowerCase()
        const show = !q || label.includes(q) || topic.includes(q)
        r.hidden = !show

        if (show) {
          visible += 1
        }
      })

      if (els.sidebarEmpty) {
        els.sidebarEmpty.hidden = visible > 0
      }

      requestAnimationFrame(() => moveGlider(els, state))
    },
    { signal }
  )

  root
    .querySelector('[data-action="open-sidebar"]')
    ?.addEventListener('click', () => openSidebar(els), { signal })
  root
    .querySelector('[data-action="close-sidebar"]')
    ?.addEventListener('click', () => closeDrawers(els), { signal })
  els.drawerScrim?.addEventListener('click', () => closeDrawers(els), {
    signal
  })
  els.zenBtn?.addEventListener('click', () => toggleZen(els, state), { signal })

  root.querySelectorAll('[data-action="new-channel"]').forEach((b) => {
    b.addEventListener('click', () => openNewChannel(els, state), { signal })
  })
  root.querySelectorAll('[data-action="close-new-channel"]').forEach((b) => {
    b.addEventListener('click', () => closeNewChannel(els), { signal })
  })
  els.ncModal?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.ncModal) {
        closeNewChannel(els)
      }
    },
    { signal }
  )
  els.ncForm?.addEventListener(
    'submit',
    (e) => handleNewChannelSubmit(els, state, e),
    { signal }
  )

  els.palette?.addEventListener(
    'click',
    (e) => {
      if (e.target === els.palette) {
        closePalette(els)
      }
    },
    { signal }
  )
  els.palInput?.addEventListener(
    'input',
    () => {
      state.palIdx = 0
      renderPalette(els, state)
    },
    { signal }
  )
  els.palInput?.addEventListener(
    'keydown',
    (e) => {
      const items = Array.from(
        els.palList?.querySelectorAll<HTMLButtonElement>('.pal-item') ?? []
      )

      if (e.key === 'ArrowDown' && items.length > 0) {
        e.preventDefault()
        state.palIdx = (state.palIdx + 1) % items.length
        renderPalette(els, state)
      } else if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault()
        state.palIdx = (state.palIdx - 1 + items.length) % items.length
        renderPalette(els, state)
      } else if (e.key === 'Enter' && items[state.palIdx]) {
        e.preventDefault()
        items[state.palIdx].click()
      }
    },
    { signal }
  )

  document.addEventListener(
    'click',
    () => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      if (els.emojiPopover && !els.emojiPopover.hidden) {
        closeEmoji(els, state)
      }
    },
    { signal }
  )

  document.addEventListener(
    'rail:search',
    () => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      if (els.palette?.hidden) {
        openPalette(els, state)
      } else {
        closePalette(els)
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (e) => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      const target = e.target as HTMLElement | null
      const tag = target?.tagName ?? ''
      const typing = tag === 'INPUT' || tag === 'TEXTAREA'

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()

        if (els.palette?.hidden) {
          openPalette(els, state)
        } else {
          closePalette(els)
        }

        return
      }

      if (e.key === 'Escape') {
        if (els.lightbox && !els.lightbox.hidden) {
          closeLightbox(els)
          return
        }

        if (els.palette && !els.palette.hidden) {
          closePalette(els)
          return
        }

        if (els.ncModal && !els.ncModal.hidden) {
          closeNewChannel(els)
          return
        }

        if (els.emojiPopover && !els.emojiPopover.hidden) {
          closeEmoji(els, state)
          return
        }

        if (
          els.channelsPane?.dataset.open === 'true' ||
          els.contextPane?.dataset.drawer === 'true'
        ) {
          closeDrawers(els)
          return
        }

        if (root.dataset.zen === 'true') {
          toggleZen(els, state, false)
        }

        return
      }

      if (
        typing ||
        (els.palette && !els.palette.hidden) ||
        (els.ncModal && !els.ncModal.hidden)
      ) {
        return
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        stepConv(els, state, 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        stepConv(els, state, -1)
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault()
        toggleZen(els, state)
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault()
        openNewChannel(els, state)
      }
    },
    { signal }
  )

  const navWindow = window as WindowWithNavigation
  window.addEventListener(
    'resize',
    () => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      moveGlider(els, state)

      if (
        window.innerWidth > 1180 &&
        els.contextPane?.dataset.drawer === 'true'
      ) {
        delete els.contextPane.dataset.drawer

        if (!els.channelsPane?.dataset.open && els.drawerScrim) {
          els.drawerScrim.hidden = true
        }
      }
    },
    { passive: true, signal }
  )
  navWindow.navigation?.addEventListener(
    'navigatesuccess',
    () => {
      cleanupIfDetached(root, state, controller, resizeObserver)
    },
    { signal }
  )
  window.addEventListener(
    'popstate',
    () => {
      cleanupIfDetached(root, state, controller, resizeObserver)
    },
    { signal }
  )

  requestAnimationFrame(() =>
    requestAnimationFrame(() => moveGlider(els, state))
  )
}

let navBound = false

function bootChat(): void {
  if (!navBound) {
    navBound = true
    const navWindow = window as WindowWithNavigation
    navWindow.navigation?.addEventListener('navigatesuccess', initChat)
    window.addEventListener('popstate', initChat)
  }

  initChat()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootChat)
} else {
  bootChat()
}
