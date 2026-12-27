import confetti from 'canvas-confetti'
import {
  CURRENT_USER_ID as HG_CURRENT_USER_ID,
  EMOJI_CATS as HG_EMOJI_CATS,
  INITIAL_ROOMS as HG_INITIAL_ROOMS,
  MEMBERS as HG_MEMBERS,
  PRESENCE_MOODS as HG_PRESENCE_MOODS,
  QUICK_REACTIONS as HG_QUICK_REACTIONS,
  YT_PRESETS as HG_YT_PRESETS
} from './data.ts'
import * as detailsCss from './Details/style.css'
import * as loungePaneCss from './LoungePane/style.css'
import * as overlaysCss from './Overlays/style.css'
import * as roomsPaneCss from './RoomsPane/style.css'
import * as stageBarCss from './StageBar/style.css'
import * as theaterCss from './Theater/style.css'
import * as css from './style.css'
type VibeFilter = 'all' | 'Live' | 'Music' | 'Cinema' | 'Nature' | 'Saved'
type RoomVibe = 'Live' | 'Music' | 'Cinema' | 'Nature'
type LayoutMode = 'side' | 'below' | 'cinema'
type StageTab = 'overview' | 'queue' | 'polls' | 'moments'
type ChatTab = 'chat' | 'people' | 'queue'
type EmojiCategory = 'React' | 'Cozy' | 'Symbols'
type PresenceMood = 'Listening' | 'Deep work' | 'Tea break' | 'Watching'

interface HgMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  mood: PresenceMood
  illus?: boolean
}

interface HgQueueItem {
  id: string
  title: string
  ytId: string
  by: string
  duration: string
  thumb: string
  votes: number
}

interface HgPollOption {
  label: string
  votes: number
}

interface HgPoll {
  id: string
  question: string
  options: HgPollOption[]
}

interface HgMoment {
  id: string
  atSec: number
  label: string
  authorId: string
  shared?: boolean
}

interface HgMessage {
  id: string
  authorId?: string
  time?: string
  text: string
  spoiler?: boolean
  replyTo?: string | null
  reactions?: Record<string, number>
  system?: boolean
}

interface HgRoom {
  id: string
  name: string
  vibe: RoomVibe
  status: 'live' | 'replay'
  hostId: string
  ytId: string
  nocookie: boolean
  thumb: string
  nowPlaying: string
  durationSec: number
  elapsedSec: number
  startedLabel: string
  desc: string
  pinned: string
  intermission: boolean
  intermissionNote: string
  slowMode: number
  emojiOnly: boolean
  viewers: string[]
  quietCount: number
  topics: string[]
  queue: HgQueueItem[]
  polls: HgPoll[]
  messages: HgMessage[]
  moments: HgMoment[]
}

interface HgPreset {
  label: string
  id: string
  duration: string
  thumb: string
}

interface HgPayload {
  currentUserId: string
  members: Record<string, HgMember>
  presets: HgPreset[]
  quickReactions: string[]
  emojiCats: Record<EmojiCategory, string[]>
  moods: PresenceMood[]
  rooms: HgRoom[]
}

interface HgPrefs {
  showCard: boolean
  bursts: boolean
  compact: boolean
  autoSpoiler: boolean
  myMood: PresenceMood
}

interface HgPersisted {
  rooms?: HgRoom[]
  savedRooms?: string[]
  prefs?: Partial<HgPrefs>
  pollVotes?: Record<string, number>
  queueVotes?: string[]
}

interface HgState {
  payload: HgPayload
  rooms: HgRoom[]
  savedRooms: Set<string>
  prefs: HgPrefs
  pollVotes: Record<string, number>
  queueVotes: Set<string>
  activeRoomId: string
  vibeFilter: VibeFilter
  roomQuery: string
  layout: LayoutMode
  stageTab: StageTab
  chatTab: ChatTab
  tunedIn: boolean
  playing: boolean
  syncedElapsedOffset: number
  admin: boolean
  lightsDim: boolean
  spoilerMode: boolean
  replyToId: string | null
  pinDismissed: Set<string>
  revealedSpoilers: Set<string>
  emojiCat: EmojiCategory
  slowRemaining: number
  slowTimer: ReturnType<typeof setInterval> | null
  clockTimer: ReturnType<typeof setInterval> | null
  burstStreak: number
  burstStreakTimer: ReturnType<typeof setTimeout> | null
  gliderTimer: ReturnType<typeof setTimeout> | null
  palIdx: number
}

interface HgElements {
  root: HTMLElement
  roomsList: HTMLElement | null
  roomsCount: HTMLElement | null
  roomSearchInput: HTMLInputElement | null
  adminModeBtn: HTMLButtonElement | null
  layoutTabsEl: HTMLElement | null
  layoutGlider: HTMLElement | null
  stageStatusText: HTMLElement | null
  stageVibe: HTMLElement | null
  stageStarted: HTMLElement | null
  stageRoomTitle: HTMLElement | null
  lightsBtn: HTMLButtonElement | null
  screenCurtain: HTMLElement | null
  curtainImg: HTMLImageElement | null
  curtainKicker: HTMLElement | null
  curtainTitle: HTMLElement | null
  curtainSub: HTMLElement | null
  openYtExternal: HTMLAnchorElement | null
  intermissionSlate: HTMLElement | null
  intermissionNote: HTMLElement | null
  embedHost: HTMLElement | null
  burstLayer: HTMLElement | null
  syncPlayBtn: HTMLButtonElement | null
  tlTime: HTMLElement | null
  tlDur: HTMLElement | null
  tlTrack: HTMLElement | null
  tlRail: HTMLElement | null
  tlFill: HTMLElement | null
  tlMarkers: HTMLElement | null
  resyncBtn: HTMLButtonElement | null
  reloadEmbedBtn: HTMLButtonElement | null
  stageViewerCount: HTMLElement | null
  stageHostName: HTMLElement | null
  myMoodSelect: HTMLSelectElement | null
  toggleBurstsBtn: HTMLButtonElement | null
  saveRoomBtn: HTMLButtonElement | null
  adminIntermissionBtn: HTMLButtonElement | null
  adminEmojiOnlyBtn: HTMLButtonElement | null
  adminSlowSelect: HTMLSelectElement | null
  queueCountBadge: HTMLElement | null
  momentsCountBadge: HTMLElement | null
  stagePanelOverview: HTMLElement | null
  stagePanelQueue: HTMLElement | null
  stagePanelPolls: HTMLElement | null
  stagePanelMoments: HTMLElement | null
  queueAddForm: HTMLFormElement | null
  queueUrlInput: HTMLInputElement | null
  queueTitleInput: HTMLInputElement | null
  queueList: HTMLElement | null
  stagePollsList: HTMLElement | null
  stageNoteForm: HTMLFormElement | null
  stageNoteInput: HTMLInputElement | null
  stageMomentsList: HTMLElement | null
  peopleCountBadge: HTMLElement | null
  chatPanelChat: HTMLElement | null
  chatPanelPeople: HTMLElement | null
  chatPanelQueue: HTMLElement | null
  pinnedMsgBar: HTMLElement | null
  miniPollSlot: HTMLElement | null
  chatMessages: HTMLElement | null
  chatModeNotice: HTMLElement | null
  replyPreview: HTMLElement | null
  replyPreviewText: HTMLElement | null
  chatForm: HTMLFormElement | null
  chatInput: HTMLInputElement | null
  chatSendBtn: HTMLButtonElement | null
  spoilerToggleBtn: HTMLButtonElement | null
  spoilerActiveHint: HTMLElement | null
  slowCooldownLabel: HTMLElement | null
  roomVisToggle: HTMLInputElement | null
  peopleList: HTMLElement | null
  sideQueueList: HTMLElement | null
  emojiPopover: HTMLElement | null
  emojiPickerBtn: HTMLButtonElement | null
  emojiCats: HTMLElement | null
  emojiGrid: HTMLElement | null
  memberCardPop: HTMLElement | null
  prefsPopover: HTMLElement | null
  prefsTrigger: HTMLButtonElement | null
  prefShowCard: HTMLInputElement | null
  prefBursts: HTMLInputElement | null
  prefCompactChat: HTMLInputElement | null
  prefSpoilers: HTMLInputElement | null
  ytLinkModal: HTMLElement | null
  ytLinkForm: HTMLFormElement | null
  ytUrlInput: HTMLInputElement | null
  ytParsePreview: HTMLElement | null
  ytPresetsEl: HTMLElement | null
  ytNoteInput: HTMLInputElement | null
  ytNocookieChk: HTMLInputElement | null
  createRoomModal: HTMLElement | null
  createRoomForm: HTMLFormElement | null
  crName: HTMLInputElement | null
  crVibe: HTMLSelectElement | null
  crSlow: HTMLSelectElement | null
  crYtUrl: HTMLInputElement | null
  crDesc: HTMLTextAreaElement | null
  pollModal: HTMLElement | null
  pollForm: HTMLFormElement | null
  pollQ: HTMLInputElement | null
  pollOpts: HTMLTextAreaElement | null
  palette: HTMLElement | null
  palInput: HTMLInputElement | null
  palList: HTMLElement | null
}

interface HgPaletteCmd {
  label: string
  meta: string
  run: () => void
}

const HG_STORE_KEY = 'hangouts_state_v2'
const HG_ESCAPE_RE = /[&<>"']/g
const HG_YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/
const HG_YT_WWW_RE = /^www\./
const HG_YT_PATH_RE = /\/(?:live|embed|shorts|v)\/([a-zA-Z0-9_-]{11})/
const HG_TS_RE = /(\b\d{1,2}:\d{2}\b)/g
const HG_NEWLINE_RE = /\r?\n/
const HG_EMOJI_STRIP_RE =
  // oxlint-disable-next-line no-misleading-character-class -- WHY: ZWJ and variation selector must be stripped individually to detect composed emoji-only messages
  /[\s\p{Emoji_Presentation}\p{Extended_Pictographic}\u200d\ufe0f]/gu

const HG_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const HG_PAUSE_SVG =
  '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/></svg>'
const HG_PLAY_SVG =
  '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>'
const HG_CHAT_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>'

type HangoutsRuntime = {
  root: HTMLElement
  els: HgElements
  state: HgState
}
type HangoutsRoot = HTMLElement & { __hangoutsRt?: HangoutsRuntime }

function getHangoutsRt(): HangoutsRuntime | null {
  return (
    (document.getElementById('hangouts') as HangoutsRoot | null)
      ?.__hangoutsRt ?? null
  )
}

function hgEscape(value: string | number | null | undefined): string {
  return String(value ?? '').replace(
    HG_ESCAPE_RE,
    (ch) => HG_ESCAPE_MAP[ch] ?? ch
  )
}

function hgFormatTs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function hgParseTs(token: string): number | null {
  const parts = token.trim().split(':')
  if (parts.length !== 2) {
    return null
  }
  const m = Number(parts[0])
  const s = Number(parts[1])
  if (!Number.isFinite(m) || !Number.isFinite(s) || m < 0 || s < 0 || s > 59) {
    return null
  }
  return m * 60 + s
}

function hgNowClock(): string {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function hgParseYouTubeId(input: string): string | null {
  const raw = input.trim()
  if (!raw) {
    return null
  }
  if (HG_YT_ID_RE.test(raw)) {
    return raw
  }
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`)
    const host = parsed.hostname.replace(HG_YT_WWW_RE, '')
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0]
      return seg && HG_YT_ID_RE.test(seg) ? seg : null
    }
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v')
      if (v && HG_YT_ID_RE.test(v)) {
        return v
      }
      const match = HG_YT_PATH_RE.exec(parsed.pathname)
      if (match?.[1]) {
        return match[1]
      }
    }
  } catch {
    return null
  }
  return null
}

function hgIsEmojiOnly(str: string): boolean {
  const trimmed = str.trim()
  if (!trimmed) {
    return false
  }
  return trimmed.replace(HG_EMOJI_STRIP_RE, '').length === 0
}

function hgToast(message: string): void {
  document.dispatchEvent(new CustomEvent('shell:toast', { detail: { message } }))
}

function hgLinkTimestamps(escapedText: string): string {
  return escapedText.replace(
    HG_TS_RE,
    (match) =>
      `<button type="button" class="${css.tsLink}" data-jump-ts="${match}" title="Jump timeline to ${match}">${match}</button>`
  )
}

function hgFireConfetti(prefs: HgPrefs): void {
  if (
    !prefs.bursts ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }
  try {
    void confetti({
      particleCount: 38,
      spread: 60,
      origin: { y: 0.72 },
      disableForReducedMotion: true
    })
  } catch {
    return
  }
}

function hgReadPayload(): HgPayload {
  return {
    currentUserId: HG_CURRENT_USER_ID,
    members: HG_MEMBERS,
    presets: HG_YT_PRESETS,
    quickReactions: HG_QUICK_REACTIONS,
    emojiCats: HG_EMOJI_CATS,
    moods: HG_PRESENCE_MOODS,
    rooms: HG_INITIAL_ROOMS
  }
}

function hgPersist(state: HgState): void {
  try {
    const data: HgPersisted = {
      rooms: state.rooms,
      savedRooms: Array.from(state.savedRooms),
      prefs: state.prefs,
      pollVotes: state.pollVotes,
      queueVotes: Array.from(state.queueVotes)
    }
    localStorage.setItem(HG_STORE_KEY, JSON.stringify(data))
  } catch {
    return
  }
}

function hgLoadPersisted(): HgPersisted {
  try {
    const raw = localStorage.getItem(HG_STORE_KEY)
    if (!raw) {
      return {}
    }
    return JSON.parse(raw) as HgPersisted
  } catch {
    return {}
  }
}

function hgGetRoom(state: HgState): HgRoom {
  return (
    state.rooms.find((r) => r.id === state.activeRoomId) ?? state.rooms[0]
  )
}

function hgGetMember(state: HgState, id?: string): HgMember {
  return (
    (id ? state.payload.members[id] : undefined) ??
    state.payload.members[state.payload.currentUserId]
  )
}

function hgQueryElements(root: HTMLElement): HgElements {
  return {
    root,
    roomsList: root.querySelector('#hg-rooms-list'),
    roomsCount: root.querySelector('#hg-rooms-count'),
    roomSearchInput: root.querySelector('#hg-room-search'),
    adminModeBtn: root.querySelector('#hg-admin-mode-btn'),
    layoutTabsEl: root.querySelector('#hg-layout-tabs'),
    layoutGlider: root.querySelector('#hg-layout-glider'),
    stageStatusText: root.querySelector('#hg-stage-status-text'),
    stageVibe: root.querySelector('#hg-stage-vibe'),
    stageStarted: root.querySelector('#hg-stage-started'),
    stageRoomTitle: root.querySelector('#hg-stage-room-title'),
    lightsBtn: root.querySelector('#hg-lights-btn'),
    screenCurtain: root.querySelector('#hg-screen-curtain'),
    curtainImg: root.querySelector('#hg-curtain-img'),
    curtainKicker: root.querySelector('#hg-curtain-kicker'),
    curtainTitle: root.querySelector('#hg-curtain-title'),
    curtainSub: root.querySelector('#hg-curtain-sub'),
    openYtExternal: root.querySelector('#hg-open-yt-external'),
    intermissionSlate: root.querySelector('#hg-intermission-slate'),
    intermissionNote: root.querySelector('#hg-intermission-note'),
    embedHost: root.querySelector('#hg-embed-host'),
    burstLayer: root.querySelector('#hg-reaction-burst-layer'),
    syncPlayBtn: root.querySelector('#hg-sync-play-btn'),
    tlTime: root.querySelector('#hg-tl-time'),
    tlDur: root.querySelector('#hg-tl-dur'),
    tlTrack: root.querySelector('#hg-tl-track'),
    tlRail: root.querySelector('#hg-tl-rail'),
    tlFill: root.querySelector('#hg-tl-fill'),
    tlMarkers: root.querySelector('#hg-tl-markers'),
    resyncBtn: root.querySelector('#hg-resync-btn'),
    reloadEmbedBtn: root.querySelector('#hg-reload-embed-btn'),
    stageViewerCount: root.querySelector('#hg-stage-viewer-count'),
    stageHostName: root.querySelector('#hg-stage-host-name'),
    myMoodSelect: root.querySelector('#hg-my-mood-select'),
    toggleBurstsBtn: root.querySelector('#hg-toggle-bursts-btn'),
    saveRoomBtn: root.querySelector('#hg-save-room-btn'),
    adminIntermissionBtn: root.querySelector('#hg-admin-intermission-btn'),
    adminEmojiOnlyBtn: root.querySelector('#hg-admin-emoji-only-btn'),
    adminSlowSelect: root.querySelector('#hg-admin-slow-select'),
    queueCountBadge: root.querySelector('#hg-queue-count-badge'),
    momentsCountBadge: root.querySelector('#hg-moments-count-badge'),
    stagePanelOverview: root.querySelector('#hg-stage-panel-overview'),
    stagePanelQueue: root.querySelector('#hg-stage-panel-queue'),
    stagePanelPolls: root.querySelector('#hg-stage-panel-polls'),
    stagePanelMoments: root.querySelector('#hg-stage-panel-moments'),
    queueAddForm: root.querySelector('#hg-queue-add-form'),
    queueUrlInput: root.querySelector('#hg-queue-url-input'),
    queueTitleInput: root.querySelector('#hg-queue-title-input'),
    queueList: root.querySelector('#hg-queue-list'),
    stagePollsList: root.querySelector('#hg-stage-polls-list'),
    stageNoteForm: root.querySelector('#hg-stage-note-form'),
    stageNoteInput: root.querySelector('#hg-stage-note-input'),
    stageMomentsList: root.querySelector('#hg-stage-moments-list'),
    peopleCountBadge: root.querySelector('#hg-people-count-badge'),
    chatPanelChat: root.querySelector('#hg-chat-panel-chat'),
    chatPanelPeople: root.querySelector('#hg-chat-panel-people'),
    chatPanelQueue: root.querySelector('#hg-chat-panel-queue'),
    pinnedMsgBar: root.querySelector('#hg-pinned-msg-bar'),
    miniPollSlot: root.querySelector('#hg-mini-poll-slot'),
    chatMessages: root.querySelector('#hg-chat-messages'),
    chatModeNotice: root.querySelector('#hg-chat-mode-notice'),
    replyPreview: root.querySelector('#hg-reply-preview'),
    replyPreviewText: root.querySelector('#hg-reply-preview-text'),
    chatForm: root.querySelector('#hg-chat-form'),
    chatInput: root.querySelector('#hg-chat-input'),
    chatSendBtn: root.querySelector('#hg-chat-send-btn'),
    spoilerToggleBtn: root.querySelector('#hg-spoiler-toggle-btn'),
    spoilerActiveHint: root.querySelector('#hg-spoiler-active-hint'),
    slowCooldownLabel: root.querySelector('#hg-slow-cooldown-label'),
    roomVisToggle: root.querySelector('#hg-room-vis-toggle'),
    peopleList: root.querySelector('#hg-people-list'),
    sideQueueList: root.querySelector('#hg-side-queue-list'),
    emojiPopover: root.querySelector('#hg-emoji-popover'),
    emojiPickerBtn: root.querySelector('#hg-emoji-picker-btn'),
    emojiCats: root.querySelector('#hg-emoji-cats'),
    emojiGrid: root.querySelector('#hg-emoji-grid'),
    memberCardPop: root.querySelector('#hg-member-card-pop'),
    prefsPopover: root.querySelector('#hg-prefs-popover'),
    prefsTrigger: root.querySelector('#hg-prefs-trigger'),
    prefShowCard: root.querySelector('#hg-pref-show-card'),
    prefBursts: root.querySelector('#hg-pref-bursts'),
    prefCompactChat: root.querySelector('#hg-pref-compact-chat'),
    prefSpoilers: root.querySelector('#hg-pref-spoilers'),
    ytLinkModal: root.querySelector('#hg-yt-link-modal'),
    ytLinkForm: root.querySelector('#hg-yt-link-form'),
    ytUrlInput: root.querySelector('#hg-yt-url-input'),
    ytParsePreview: root.querySelector('#hg-yt-parse-preview'),
    ytPresetsEl: root.querySelector('#hg-yt-presets'),
    ytNoteInput: root.querySelector('#hg-yt-note-input'),
    ytNocookieChk: root.querySelector('#hg-yt-nocookie-chk'),
    createRoomModal: root.querySelector('#hg-create-room-modal'),
    createRoomForm: root.querySelector('#hg-create-room-form'),
    crName: root.querySelector('#hg-cr-name'),
    crVibe: root.querySelector('#hg-cr-vibe'),
    crSlow: root.querySelector('#hg-cr-slow'),
    crYtUrl: root.querySelector('#hg-cr-yt-url'),
    crDesc: root.querySelector('#hg-cr-desc'),
    pollModal: root.querySelector('#hg-poll-modal'),
    pollForm: root.querySelector('#hg-poll-form'),
    pollQ: root.querySelector('#hg-poll-q'),
    pollOpts: root.querySelector('#hg-poll-opts'),
    palette: root.querySelector('#hg-palette'),
    palInput: root.querySelector('#hg-palette-input'),
    palList: root.querySelector('#hg-palette-list')
  }
}

function hgMoveLayoutGlider(els: HgElements): void {
  if (!els.layoutGlider || !els.layoutTabsEl) {
    return
  }
  const active = els.layoutTabsEl.querySelector<HTMLElement>(
    `.${stageBarCss.ltBtn}[data-active="true"]`
  )
  if (!active || active.offsetWidth === 0) {
    return
  }
  els.layoutGlider.style.width = `${active.offsetWidth}px`
  els.layoutGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function hgSwitchLayout(
  els: HgElements,
  state: HgState,
  layout: LayoutMode
): void {
  state.layout = layout
  els.root.dataset.layout = layout
  for (const btn of els.root.querySelectorAll<HTMLElement>('[data-set-layout]')) {
    if (btn.dataset.setLayout === layout) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }
  if (layout === 'below') {
    document.dispatchEvent(
      new CustomEvent('window:set-aside-layout', { detail: { layout: 'below' } })
    )
    document.dispatchEvent(
      new CustomEvent('window:toggle-aside', { detail: { open: true } })
    )
  } else if (layout === 'cinema') {
    document.dispatchEvent(
      new CustomEvent('window:set-aside-layout', { detail: { layout: 'side' } })
    )
    document.dispatchEvent(
      new CustomEvent('window:toggle-aside', { detail: { open: false } })
    )
  } else {
    document.dispatchEvent(
      new CustomEvent('window:set-aside-layout', { detail: { layout: 'side' } })
    )
    document.dispatchEvent(
      new CustomEvent('window:toggle-aside', { detail: { open: true } })
    )
  }
  hgMoveLayoutGlider(els)
  requestAnimationFrame(() => hgMoveLayoutGlider(els))
}

function hgSyncPrefs(els: HgElements, state: HgState): void {
  const { prefs } = state
  if (els.prefShowCard) {
    els.prefShowCard.checked = prefs.showCard
  }
  if (els.roomVisToggle) {
    els.roomVisToggle.checked = prefs.showCard
  }
  if (els.prefBursts) {
    els.prefBursts.checked = prefs.bursts
  }
  els.toggleBurstsBtn?.setAttribute('aria-pressed', String(prefs.bursts))
  if (els.prefCompactChat) {
    els.prefCompactChat.checked = prefs.compact
  }
  if (els.prefSpoilers) {
    els.prefSpoilers.checked = prefs.autoSpoiler
  }
  if (els.myMoodSelect) {
    els.myMoodSelect.value = prefs.myMood
  }
  els.root.dataset.compact = String(prefs.compact)
}

function hgClosePopovers(els: HgElements): void {
  if (els.emojiPopover) {
    els.emojiPopover.hidden = true
  }
  els.emojiPickerBtn?.setAttribute('aria-expanded', 'false')
  if (els.memberCardPop) {
    els.memberCardPop.hidden = true
  }
  if (els.prefsPopover) {
    els.prefsPopover.hidden = true
  }
  els.prefsTrigger?.setAttribute('aria-expanded', 'false')
}

function hgCloseDrawers(_els?: HgElements): void {
  document.dispatchEvent(new Event('window:close-drawers'))
}

function hgRenderRooms(els: HgElements, state: HgState): void {
  if (!els.roomsList) {
    return
  }
  const q = state.roomQuery.trim().toLowerCase()
  const filtered = state.rooms.filter((r) => {
    if (state.vibeFilter === 'Saved' && !state.savedRooms.has(r.id)) {
      return false
    }
    if (
      state.vibeFilter !== 'all' &&
      state.vibeFilter !== 'Saved' &&
      r.vibe !== state.vibeFilter
    ) {
      return false
    }
    if (q) {
      const hay = `${r.name} ${r.vibe} ${r.nowPlaying} ${r.desc} ${r.topics.join(' ')}`.toLowerCase()
      return hay.includes(q)
    }
    return true
  })

  if (els.roomsCount) {
    els.roomsCount.textContent = String(filtered.length)
  }

  els.roomsList.innerHTML =
    filtered.length > 0
      ? filtered
          .map((r) => {
            const total = r.viewers.length + r.quietCount + (state.prefs.showCard ? 1 : 0)
            const statusText = r.intermission
              ? 'Intermission'
              : r.status === 'replay'
                ? 'Replay'
                : 'Live'
            const statusVal = r.intermission || r.status === 'replay' ? 'muted' : 'live'
            const vibeLabel = statusText === 'Live' && r.vibe === 'Live' ? 'Stream' : r.vibe
            const avatars = r.viewers
              .slice(0, 3)
              .map((id) => state.payload.members[id])
              .filter(Boolean)
              .map(
                (m) =>
                  `<img src="${hgEscape(m.avatar)}" alt="" referrerpolicy="no-referrer" data-illus="${m.illus ? 'true' : 'false'}" />`
              )
              .join('')
            const params = new URLSearchParams()
            if (state.vibeFilter && state.vibeFilter !== 'all') params.set('vibe', state.vibeFilter)
            if (state.layout && state.layout !== 'side') params.set('layout', state.layout)
            if (state.stageTab && state.stageTab !== 'overview') params.set('tab', state.stageTab)
            if (state.chatTab && state.chatTab !== 'chat') params.set('panel', state.chatTab)
            const qs = params.toString()
            const href = `/hangouts/${encodeURIComponent(r.id)}${qs ? `?${qs}` : ''}`
            return `<a href="${hgEscape(href)}" class="${roomsPaneCss.roomRow}" data-open-room="${hgEscape(r.id)}" data-active="${r.id === state.activeRoomId}"><div class="${roomsPaneCss.rThumb}"><img src="${hgEscape(r.thumb)}" alt="" referrerpolicy="no-referrer" loading="lazy" /></div><div class="${roomsPaneCss.rBody}"><div class="${roomsPaneCss.rMeta}"><span class="${css.rStatus}" data-status="${statusVal}">${statusText}</span><span aria-hidden="true">·</span><span>${hgEscape(vibeLabel)}</span><span class="${roomsPaneCss.rSpacer}"></span><span class="${roomsPaneCss.rCount}">${total}</span></div><strong class="${roomsPaneCss.rTitle}">${hgEscape(r.name)}</strong><div class="${roomsPaneCss.rFoot}"><div class="${css.avatarStack}" data-size="sm" aria-hidden="true">${avatars}</div><span class="${roomsPaneCss.rTrack}">${hgEscape(r.nowPlaying)}</span></div></div></a>`
          })
          .join('')
      : `<p class="${roomsPaneCss.roomEmpty}">No rooms match this filter.</p>`
}

function hgRenderTimeline(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  const ratio = r.durationSec > 0 ? Math.min(1, r.elapsedSec / r.durationSec) : 0
  if (els.tlTime) {
    els.tlTime.textContent = hgFormatTs(r.elapsedSec)
  }
  if (els.tlDur) {
    els.tlDur.textContent = hgFormatTs(r.durationSec)
  }
  if (els.tlTrack) {
    els.tlTrack.textContent = r.nowPlaying
  }
  if (els.tlFill) {
    els.tlFill.style.transform = `scaleX(${ratio})`
  }
  if (els.tlRail) {
    els.tlRail.setAttribute('aria-valuemax', String(r.durationSec))
    els.tlRail.setAttribute('aria-valuenow', String(Math.floor(r.elapsedSec)))
  }
  if (els.syncPlayBtn) {
    els.syncPlayBtn.innerHTML = state.playing ? HG_PAUSE_SVG : HG_PLAY_SVG
    els.syncPlayBtn.setAttribute('aria-pressed', String(state.playing))
  }
  if (els.resyncBtn) {
    const label = els.resyncBtn.querySelector('span')
    if (label) {
      label.textContent = state.syncedElapsedOffset === 0 ? 'Synced' : 'Resync'
    }
  }
  if (els.tlMarkers) {
    els.tlMarkers.innerHTML = r.moments
      .map((mo) => {
        const pos = Math.min(
          99,
          Math.max(1, r.durationSec > 0 ? (mo.atSec / r.durationSec) * 100 : 1)
        )
        const title = `${hgFormatTs(mo.atSec)} — ${mo.label}`
        return `<button type="button" class="${theaterCss.tlDot}" data-shared="${mo.shared ? 'true' : 'false'}" style="left:${pos}%" data-jump-sec="${mo.atSec}" title="${hgEscape(title)}" aria-label="Jump to ${hgEscape(title)}"></button>`
      })
      .join('')
  }
}

function hgRenderTheater(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  const host = hgGetMember(state, r.hostId)
  const total = r.viewers.length + r.quietCount + (state.prefs.showCard ? 1 : 0)

  if (els.stageRoomTitle) {
    els.stageRoomTitle.textContent = r.name
  }
  if (els.stageStatusText) {
    if (r.intermission) {
      els.stageStatusText.dataset.kind = 'intermission'
      els.stageStatusText.textContent = 'Intermission'
    } else if (r.status === 'replay') {
      els.stageStatusText.dataset.kind = 'replay'
      els.stageStatusText.textContent = 'Replay'
    } else {
      els.stageStatusText.dataset.kind = 'live'
      els.stageStatusText.textContent = 'Live'
    }
  }
  if (els.stageVibe) {
    els.stageVibe.textContent =
      !r.intermission && r.status === 'live' && r.vibe === 'Live' ? 'Stream' : r.vibe
  }
  if (els.stageStarted) {
    els.stageStarted.textContent = r.startedLabel
  }
  if (els.curtainImg) {
    els.curtainImg.src = r.thumb
    els.curtainImg.alt = r.name
  }
  if (els.curtainKicker) {
    const mode = r.nocookie ? 'No-cookie screening' : 'Direct screening'
    els.curtainKicker.textContent = `${mode} · ${r.nowPlaying}`
  }
  if (els.curtainTitle) {
    els.curtainTitle.textContent = r.name
  }
  if (els.curtainSub) {
    els.curtainSub.textContent = r.nocookie
      ? 'Loads directly from youtube-nocookie.com only when you click tune in.'
      : 'Loads YouTube directly when you click tune in.'
  }
  if (els.openYtExternal) {
    els.openYtExternal.href = `https://www.youtube.com/watch?v=${encodeURIComponent(r.ytId)}`
  }
  if (els.intermissionSlate) {
    els.intermissionSlate.hidden = !r.intermission
  }
  if (els.intermissionNote) {
    els.intermissionNote.textContent =
      r.intermissionNote || 'Grab tea — next video starts in a moment.'
  }
  if (els.stageViewerCount) {
    els.stageViewerCount.textContent = `${total} here`
  }
  if (els.stageHostName) {
    els.stageHostName.textContent = `Host: ${host.name}`
  }

  els.saveRoomBtn?.setAttribute('aria-pressed', String(state.savedRooms.has(r.id)))
  els.adminIntermissionBtn?.setAttribute('aria-pressed', String(r.intermission))
  els.adminEmojiOnlyBtn?.setAttribute('aria-pressed', String(r.emojiOnly))
  if (els.adminSlowSelect) {
    els.adminSlowSelect.value = String(r.slowMode || 0)
  }

  hgRenderTimeline(els, state)
}

function hgRenderOverview(els: HgElements, state: HgState): void {
  if (!els.stagePanelOverview) {
    return
  }
  const r = hgGetRoom(state)
  const topics = r.topics.map((t, i) => `${i > 0 ? ' · ' : ''}#${hgEscape(t)}`).join('')
  const momentsHtml =
    r.moments.length > 0
      ? r.moments
          .slice(0, 4)
          .map(
            (mo) =>
              `<button type="button" class="${detailsCss.momentRow}" data-jump-sec="${mo.atSec}"><span class="${detailsCss.moTs}">${hgFormatTs(mo.atSec)}</span><span class="${detailsCss.moLbl}">${hgEscape(mo.label)}</span></button>`
          )
          .join('')
      : `<p class="${css.empty}">Press Mark moment above to bookmark a scene.</p>`
  const embedLabel = r.nocookie ? 'YouTube no-cookie' : 'YouTube embed'
  els.stagePanelOverview.innerHTML = `<div class="${detailsCss.overviewGrid}"><div class="${detailsCss.ovCol}"><h3>About this screening</h3><p>${hgEscape(r.desc)}</p><div class="${detailsCss.ovMeta}">${topics} · ${embedLabel}</div></div><div class="${detailsCss.ovCol}"><h3>Recent moments</h3><div class="${detailsCss.ovMoments}">${momentsHtml}</div></div></div>`
}

function hgRenderQueue(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  if (els.queueCountBadge) {
    els.queueCountBadge.textContent = String(r.queue.length)
  }
  const sorted = [...r.queue].sort((a, b) => {
    const va = a.votes + (state.queueVotes.has(`${r.id}:${a.id}`) ? 1 : 0)
    const vb = b.votes + (state.queueVotes.has(`${r.id}:${b.id}`) ? 1 : 0)
    return vb - va
  })
  const html =
    sorted.length > 0
      ? sorted
          .map((q) => {
            const key = `${r.id}:${q.id}`
            const voted = state.queueVotes.has(key)
            const votes = q.votes + (voted ? 1 : 0)
            const delBtn = state.admin
              ? `<button type="button" class="${roomsPaneCss.textBtn}" data-del-queue="${hgEscape(q.id)}" aria-label="Remove">Remove</button>`
              : ''
            return `<div class="${loungePaneCss.qRow}"><div class="${loungePaneCss.qThumb}"><img src="${hgEscape(q.thumb)}" alt="" referrerpolicy="no-referrer" loading="lazy" /></div><div class="${loungePaneCss.qMain}"><strong>${hgEscape(q.title)}</strong><span>${hgEscape(q.duration)} · Suggested by ${hgEscape(q.by)}</span></div><div class="${loungePaneCss.qActions}"><button type="button" class="${loungePaneCss.voteBtn}" data-vote-queue="${hgEscape(q.id)}" aria-pressed="${voted}">▲ ${votes}</button><button type="button" class="${css.ghostBtn}" data-play-queue="${hgEscape(q.id)}">Play</button>${delBtn}</div></div>`
          })
          .join('')
      : `<p class="${css.empty}">Queue is open — add a YouTube link above.</p>`

  if (els.queueList) {
    els.queueList.innerHTML = html
  }
  if (els.sideQueueList) {
    els.sideQueueList.innerHTML = `<div class="${detailsCss.queueList}">${html}</div>`
  }
}

function hgBuildPollHtml(
  roomId: string,
  poll: HgPoll,
  pollVotes: Record<string, number>
): string {
  const picked = pollVotes[`${roomId}:${poll.id}`]
  const baseTotal = poll.options.reduce((sum, o) => sum + o.votes, 0)
  const total = baseTotal + (picked !== undefined ? 1 : 0)
  const denom = Math.max(1, total)
  const optionsHtml = poll.options
    .map((o, idx) => {
      const votes = o.votes + (picked === idx ? 1 : 0)
      const ratio = votes / denom
      const pct = Math.round(ratio * 100)
      return `<button type="button" class="${loungePaneCss.pollOpt}" data-vote-poll="${hgEscape(poll.id)}|${idx}" aria-pressed="${picked === idx}"><span class="${loungePaneCss.poFill}" style="transform:scaleX(${ratio})"></span><span class="${loungePaneCss.poLbl}">${hgEscape(o.label)}</span><span class="${loungePaneCss.poPct}">${pct}%</span></button>`
    })
    .join('')
  return `<div class="${loungePaneCss.pollCard}"><div class="${loungePaneCss.pcHead}"><strong>${hgEscape(poll.question)}</strong><span>${total} votes</span></div>${optionsHtml}</div>`
}

function hgRenderPolls(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  if (els.stagePollsList) {
    els.stagePollsList.innerHTML =
      r.polls.length > 0
        ? r.polls.map((pl) => hgBuildPollHtml(r.id, pl, state.pollVotes)).join('')
        : `<p class="${css.empty}">No active polls yet.${state.admin ? ' Open Host controls to start one.' : ''}</p>`
  }
  if (els.miniPollSlot) {
    els.miniPollSlot.innerHTML =
      r.polls.length > 0 ? hgBuildPollHtml(r.id, r.polls[0], state.pollVotes) : ''
  }
}

function hgRenderMoments(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  if (els.momentsCountBadge) {
    els.momentsCountBadge.textContent = String(r.moments.length)
  }
  if (!els.stageMomentsList) {
    return
  }
  const sorted = [...r.moments].sort((a, b) => a.atSec - b.atSec)
  els.stageMomentsList.innerHTML =
    sorted.length > 0
      ? sorted
          .map((mo) => {
            const author = hgGetMember(state, mo.authorId)
            const tag = mo.shared ? author.name : 'Private'
            return `<div class="${detailsCss.momentRow}"><button type="button" class="${detailsCss.moTs}" data-jump-sec="${mo.atSec}">${hgFormatTs(mo.atSec)}</button><span class="${detailsCss.moLbl}">${hgEscape(mo.label)}</span><span class="${overlaysCss.moMeta}">${hgEscape(tag)}</span><button type="button" class="${overlaysCss.moDel}" data-del-moment="${hgEscape(mo.id)}" aria-label="Remove moment">×</button></div>`
          })
          .join('')
      : `<p class="${css.empty}">Mark a moment on the timeline or jot a note above.</p>`
}

function hgRenderPeople(els: HgElements, state: HgState): void {
  const r = hgGetRoom(state)
  const total = r.viewers.length + r.quietCount + (state.prefs.showCard ? 1 : 0)
  if (els.peopleCountBadge) {
    els.peopleCountBadge.textContent = String(total)
  }
  if (!els.peopleList) {
    return
  }
  const me = hgGetMember(state, state.payload.currentUserId)
  const rows = r.viewers
    .filter((id) => Boolean(state.payload.members[id]))
    .map((id) => {
      const m = state.payload.members[id]
      const hostTag = id === r.hostId ? 'Host · ' : ''
      return `<button type="button" class="${loungePaneCss.personRow}" data-open-member="${hgEscape(m.id)}"><img src="${hgEscape(m.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="sm" data-illus="${m.illus ? 'true' : 'false'}" /><div><strong>${hgEscape(m.name)}</strong><span>${hostTag}${hgEscape(m.mood)}</span></div></button>`
    })
  if (state.prefs.showCard) {
    rows.unshift(
      `<button type="button" class="${loungePaneCss.personRow}" data-open-member="${hgEscape(me.id)}"><img src="${hgEscape(me.avatar)}" alt="" referrerpolicy="no-referrer" class="${css.avatar}" data-size="sm" /><div><strong>${hgEscape(me.name)} (you)</strong><span>${hgEscape(state.prefs.myMood)}</span></div></button>`
    )
  }
  const quiet = r.quietCount + (state.prefs.showCard ? 0 : 1)
  els.peopleList.innerHTML = `${rows.join('')}<div class="${loungePaneCss.quietLine}">+${quiet} watching quietly</div>`
}

function hgRenderChat(
  els: HgElements,
  state: HgState,
  scrollToBottom: boolean
): void {
  const r = hgGetRoom(state)
  if (els.pinnedMsgBar) {
    const showPin = Boolean(r.pinned) && !state.pinDismissed.has(r.id)
    els.pinnedMsgBar.hidden = !showPin
    if (showPin) {
      els.pinnedMsgBar.innerHTML = `<div class="${loungePaneCss.pbCopy}"><span class="${loungePaneCss.pbKicker}">Host note</span><p>${hgEscape(r.pinned)}</p></div><button type="button" class="${css.iconBtn}" data-size="sm" data-dismiss-pin="true" aria-label="Dismiss host note">×</button>`
    }
  }

  if (els.chatModeNotice) {
    const bits: string[] = []
    if (r.emojiOnly) {
      bits.push('Emoji-only chat')
    }
    if (r.slowMode > 0) {
      bits.push(`Slow mode ${r.slowMode}s`)
    }
    els.chatModeNotice.hidden = bits.length === 0
    els.chatModeNotice.textContent = bits.join(' · ')
  }

  if (!els.chatMessages) {
    return
  }

  els.chatMessages.innerHTML =
    r.messages.length > 0
      ? r.messages
          .map((m, idx) => {
            if (m.system) {
              return `<div class="${loungePaneCss.msg}" data-variant="system">${hgEscape(m.text)}</div>`
            }
            const prev = idx > 0 ? r.messages[idx - 1] : undefined
            const grouped =
              Boolean(prev) &&
              !prev?.system &&
              !m.replyTo &&
              prev?.authorId === m.authorId
            const author = hgGetMember(state, m.authorId)
            const isHost = m.authorId === r.hostId
            const replyTarget = m.replyTo
              ? r.messages.find((x) => x.id === m.replyTo || x.authorId === m.replyTo)
              : undefined
            const replyHtml = replyTarget
              ? `<div class="${loungePaneCss.msgQuote}"><span>${hgEscape(hgGetMember(state, replyTarget.authorId).name)}</span><span class="${loungePaneCss.msgQuoteText}">${hgEscape(replyTarget.text.slice(0, 56))}</span></div>`
              : ''
            const revealed =
              !state.prefs.autoSpoiler || state.revealedSpoilers.has(m.id)
            const textHtml =
              m.spoiler && !revealed
                ? `<button type="button" class="${loungePaneCss.msgText}" data-spoiler="true" data-reveal-spoiler="${hgEscape(m.id)}" aria-label="Reveal spoiler">${hgEscape(m.text)}</button>`
                : `<p class="${loungePaneCss.msgText}">${hgLinkTimestamps(hgEscape(m.text))}</p>`
            const rxEntries = Object.entries(m.reactions ?? {}).filter(
              ([, count]) => count > 0
            )
            const rxHtml =
              rxEntries.length > 0
                ? `<div class="${loungePaneCss.msgRx}">${rxEntries.map(([emoji, count]) => `<button type="button" class="${loungePaneCss.rxChip}" data-react-msg="${hgEscape(m.id)}|${hgEscape(emoji)}" aria-pressed="false"><span>${hgEscape(emoji)}</span><span class="${loungePaneCss.rxN}">${count}</span></button>`).join('')}</div>`
                : ''
            const gutter = grouped
              ? `<time class="${loungePaneCss.msgTimeHover}">${hgEscape(m.time ?? '')}</time>`
              : `<button type="button" class="${loungePaneCss.avBtn}" data-open-member="${hgEscape(author.id)}" aria-label="View ${hgEscape(author.name)}"><img src="${hgEscape(author.avatar)}" alt="${hgEscape(author.name)}" referrerpolicy="no-referrer" class="${css.avatar}" data-size="sm" data-illus="${author.illus ? 'true' : 'false'}" /></button>`
            const roleTag = isHost ? `<span class="${loungePaneCss.msgRole}">Host</span>` : ''
            const head = grouped
              ? ''
              : `<div class="${loungePaneCss.msgHead}"><button type="button" class="${loungePaneCss.msgAuthor}" data-open-member="${hgEscape(author.id)}">${hgEscape(author.name)}</button>${roleTag}<span aria-hidden="true">·</span><time class="${loungePaneCss.msgTime}">${hgEscape(m.time ?? '')}</time></div>`
            const adminBtns = state.admin
              ? `<button type="button" data-pin-msg="${hgEscape(m.id)}" title="Pin note">📌</button><button type="button" data-del-msg="${hgEscape(m.id)}" title="Delete">×</button>`
              : ''
            return `<article class="${loungePaneCss.msg}" data-grouped="${grouped ? 'true' : 'false'}" data-msg-id="${hgEscape(m.id)}"><div class="${loungePaneCss.msgGutter}">${gutter}</div><div class="${loungePaneCss.msgBody}">${head}${replyHtml}${textHtml}${rxHtml}</div><div class="${loungePaneCss.msgTools}"><button type="button" data-react-msg="${hgEscape(m.id)}|❤️" title="Heart">❤️</button><button type="button" data-react-msg="${hgEscape(m.id)}|👏" title="Clap">👏</button><button type="button" data-reply-msg="${hgEscape(m.id)}" title="Reply">${HG_CHAT_ICON_SVG}</button>${adminBtns}</div></article>`
          })
          .join('')
      : `<p class="${css.empty}" style="text-align:center">Quiet room so far — say hello.</p>`

  if (scrollToBottom) {
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight
  }
}

function hgRenderAll(
  els: HgElements,
  state: HgState,
  scrollChat = false
): void {
  hgSyncPrefs(els, state)
  hgRenderRooms(els, state)
  hgRenderTheater(els, state)
  hgRenderOverview(els, state)
  hgRenderQueue(els, state)
  hgRenderPolls(els, state)
  hgRenderMoments(els, state)
  hgRenderPeople(els, state)
  hgRenderChat(els, state, scrollChat)
}

function hgStopEmbed(els: HgElements, state: HgState): void {
  if (els.embedHost) {
    els.embedHost.innerHTML = ''
    els.embedHost.hidden = true
  }
  if (els.screenCurtain) {
    els.screenCurtain.hidden = false
  }
  if (els.reloadEmbedBtn) {
    els.reloadEmbedBtn.hidden = true
  }
  state.tunedIn = false
}

function hgLoadEmbed(els: HgElements, state: HgState, room: HgRoom): void {
  if (!els.embedHost || !room.ytId) {
    return
  }
  const domain = room.nocookie
    ? 'https://www.youtube-nocookie.com'
    : 'https://www.youtube.com'
  const src = `${domain}/embed/${encodeURIComponent(room.ytId)}?autoplay=1&rel=0`
  els.embedHost.innerHTML = `<iframe src="${src}" title="${hgEscape(room.name)}" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
  els.embedHost.hidden = false
  if (els.screenCurtain) {
    els.screenCurtain.hidden = true
  }
  if (els.reloadEmbedBtn) {
    els.reloadEmbedBtn.hidden = false
  }
  state.tunedIn = true
}

function hgOpenRoom(els: HgElements, state: HgState, roomId: string): void {
  if (!state.rooms.some((r) => r.id === roomId)) {
    return
  }
  hgStopEmbed(els, state)
  hgCloseDrawers(els)
  hgClosePopovers(els)
  const params = new URLSearchParams()
  if (state.vibeFilter && state.vibeFilter !== 'all') {
    params.set('vibe', state.vibeFilter)
  }
  if (state.layout && state.layout !== 'side') {
    params.set('layout', state.layout)
  }
  if (state.stageTab && state.stageTab !== 'overview') {
    params.set('tab', state.stageTab)
  }
  if (state.chatTab && state.chatTab !== 'chat') {
    params.set('panel', state.chatTab)
  }
  const qs = params.toString()
  const href = `/hangouts/${encodeURIComponent(roomId)}${qs ? `?${qs}` : ''}`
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

function hgJumpToSec(els: HgElements, state: HgState, sec: number): void {
  const r = hgGetRoom(state)
  const clamped = Math.max(0, Math.min(r.durationSec, sec))
  state.syncedElapsedOffset += clamped - r.elapsedSec
  r.elapsedSec = clamped
  hgRenderTimeline(els, state)
  hgToast(`Jumped to ${hgFormatTs(clamped)}`)
}

function hgMarkMoment(
  els: HgElements,
  state: HgState,
  customLabel?: string
): void {
  const r = hgGetRoom(state)
  const label =
    customLabel?.trim() || `Marked moment at ${hgFormatTs(r.elapsedSec)}`
  r.moments.push({
    id: `mo-${Date.now()}`,
    atSec: Math.floor(r.elapsedSec),
    label,
    authorId: state.payload.currentUserId,
    shared: !customLabel
  })
  hgPersist(state)
  hgRenderTimeline(els, state)
  hgRenderOverview(els, state)
  hgRenderMoments(els, state)
  hgToast(`Moment saved at ${hgFormatTs(r.elapsedSec)}`)
}

function hgSpawnReaction(
  els: HgElements,
  state: HgState,
  emoji: string
): void {
  if (!els.burstLayer || !state.prefs.bursts) {
    return
  }
  const el = document.createElement('span')
  el.className = theaterCss.burstEmoji
  el.textContent = emoji
  el.style.right = `${10 + Math.floor(Math.random() * 68)}px`
  el.style.setProperty('--drift-x', `${Math.floor(Math.random() * 34 - 17)}px`)
  els.burstLayer.appendChild(el)
  setTimeout(() => el.remove(), 2200)

  state.burstStreak += 1
  if (state.burstStreakTimer !== null) {
    clearTimeout(state.burstStreakTimer)
  }
  state.burstStreakTimer = setTimeout(() => {
    state.burstStreak = 0
    state.burstStreakTimer = null
  }, 1600)
  if (state.burstStreak === 5) {
    hgFireConfetti(state.prefs)
  }
}

function hgToggleLights(
  els: HgElements,
  state: HgState,
  force?: boolean
): void {
  state.lightsDim = typeof force === 'boolean' ? force : !state.lightsDim
  els.root.dataset.lights = state.lightsDim ? 'dim' : 'on'
  els.lightsBtn?.setAttribute('aria-pressed', String(state.lightsDim))
  hgToast(state.lightsDim ? 'Lights dimmed (L)' : 'Lights on')
}

function hgToggleZen(
  els: HgElements,
  state: HgState,
  force?: boolean
): void {
  const winEl = document.getElementById('window')
  const next =
    typeof force === 'boolean' ? force : winEl?.dataset.zen !== 'true'
  document.dispatchEvent(
    new CustomEvent('window:toggle-zen', { detail: { zen: next } })
  )
  if (state.gliderTimer !== null) {
    clearTimeout(state.gliderTimer)
  }
  state.gliderTimer = setTimeout(() => {
    state.gliderTimer = null
    hgMoveLayoutGlider(els)
  }, 60)
}

function hgToggleAdmin(
  els: HgElements,
  state: HgState,
  force?: boolean
): void {
  state.admin = typeof force === 'boolean' ? force : !state.admin
  els.root.dataset.admin = String(state.admin)
  els.adminModeBtn?.setAttribute('aria-pressed', String(state.admin))
  hgRenderQueue(els, state)
  hgRenderPolls(els, state)
  hgRenderChat(els, state, false)
  hgToast(state.admin ? 'Host mode enabled' : 'Host mode off')
}

function hgStartSlowCooldown(
  els: HgElements,
  state: HgState,
  seconds: number
): void {
  if (state.slowTimer !== null) {
    clearInterval(state.slowTimer)
    state.slowTimer = null
  }
  state.slowRemaining = seconds
  if (seconds <= 0) {
    if (els.chatSendBtn) {
      els.chatSendBtn.disabled = false
    }
    if (els.slowCooldownLabel) {
      els.slowCooldownLabel.textContent = 'Enter to send · type mm:ss to link timeline'
    }
    return
  }
  if (els.chatSendBtn) {
    els.chatSendBtn.disabled = true
  }
  if (els.slowCooldownLabel) {
    els.slowCooldownLabel.textContent = `Slow mode: wait ${state.slowRemaining}s`
  }
  state.slowTimer = setInterval(() => {
    state.slowRemaining -= 1
    if (state.slowRemaining <= 0) {
      hgStartSlowCooldown(els, state, 0)
    } else if (els.slowCooldownLabel) {
      els.slowCooldownLabel.textContent = `Slow mode: wait ${state.slowRemaining}s`
    }
  }, 1000)
}

function hgRenderEmojiPicker(els: HgElements, state: HgState): void {
  if (!els.emojiCats || !els.emojiGrid) {
    return
  }
  const cats: EmojiCategory[] = ['React', 'Cozy', 'Symbols']
  els.emojiCats.innerHTML = cats
    .map(
      (cat) =>
        `<button type="button" data-emoji-cat="${cat}" data-active="${state.emojiCat === cat}">${cat}</button>`
    )
    .join('')
  els.emojiGrid.innerHTML = state.payload.emojiCats[state.emojiCat]
    .map(
      (emoji) =>
        `<button type="button" data-pick-emoji="${hgEscape(emoji)}">${hgEscape(emoji)}</button>`
    )
    .join('')
}

function hgOpenMemberCard(
  els: HgElements,
  state: HgState,
  memberId: string,
  anchor: HTMLElement
): void {
  const member = state.payload.members[memberId]
  if (!member || !els.memberCardPop) {
    return
  }
  hgClosePopovers(els)
  const mood =
    memberId === state.payload.currentUserId ? state.prefs.myMood : member.mood
  els.memberCardPop.innerHTML = `<div class="${overlaysCss.mcTop}"><img src="${hgEscape(member.avatar)}" alt="${hgEscape(member.name)}" referrerpolicy="no-referrer" class="${css.avatar}" data-illus="${member.illus ? 'true' : 'false'}" /><div><strong>${hgEscape(member.name)}</strong><span>${hgEscape(member.handle)} · ${hgEscape(member.role)}</span></div></div><p class="${overlaysCss.mcBio}">${hgEscape(member.bio)}</p><div class="${overlaysCss.mcFoot}"><span>${hgEscape(mood)}</span><button type="button" class="${roomsPaneCss.textBtn}" data-copy-handle="${hgEscape(member.handle)}">Copy handle</button></div>`
  els.memberCardPop.hidden = false
  const rect = anchor.getBoundingClientRect()
  els.memberCardPop.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left))}px`
  els.memberCardPop.style.top = `${rect.bottom + 168 > window.innerHeight ? Math.max(12, rect.top - 168) : rect.bottom + 8}px`
}

function hgRenderPresets(els: HgElements, state: HgState): void {
  if (!els.ytPresetsEl) {
    return
  }
  els.ytPresetsEl.innerHTML = state.payload.presets
    .map(
      (p) =>
        `<button type="button" data-yt-preset="${hgEscape(p.id)}">${hgEscape(p.label)}</button>`
    )
    .join('')
}

function hgBuildCommands(els: HgElements, state: HgState): HgPaletteCmd[] {
  const cmds: HgPaletteCmd[] = state.rooms.map((r) => ({
    label: `Join: ${r.name}`,
    meta: `${r.vibe}`,
    run: () => hgOpenRoom(els, state, r.id)
  }))
  cmds.push(
    {
      label: 'Mark current moment',
      meta: 'M',
      run: () => hgMarkMoment(els, state)
    },
    {
      label: state.lightsDim ? 'Turn lights on' : 'Dim room lights',
      meta: 'L',
      run: () => hgToggleLights(els, state)
    },
    {
      label: 'Toggle focus mode',
      meta: 'F',
      run: () => hgToggleZen(els, state)
    },
    {
      label: 'Layout: Side lounge',
      meta: 'Layout',
      run: () => hgSwitchLayout(els, state, 'side')
    },
    {
      label: 'Layout: Below screen',
      meta: 'Layout',
      run: () => hgSwitchLayout(els, state, 'below')
    },
    {
      label: 'Layout: Cinema',
      meta: 'Layout',
      run: () => hgSwitchLayout(els, state, 'cinema')
    },
    {
      label: state.admin ? 'Turn Host mode off' : 'Turn Host mode on',
      meta: 'Mod',
      run: () => hgToggleAdmin(els, state)
    }
  )
  return cmds
}

function hgRenderPalette(els: HgElements, state: HgState): void {
  if (!els.palList) {
    return
  }
  const q = (els.palInput?.value ?? '').trim().toLowerCase()
  const cmds = hgBuildCommands(els, state).filter(
    (c) => !q || `${c.label} ${c.meta}`.toLowerCase().includes(q)
  )
  state.palIdx = Math.min(state.palIdx, Math.max(0, cmds.length - 1))
  els.palList.innerHTML = cmds
    .map(
      (c, idx) =>
        `<button type="button" data-pal-idx="${idx}" data-active="${idx === state.palIdx}"><span>${hgEscape(c.label)}</span><span>${hgEscape(c.meta)}</span></button>`
    )
    .join('')
}

function hgOpenPalette(els: HgElements, state: HgState): void {
  if (!els.palette) {
    return
  }
  state.palIdx = 0
  if (els.palInput) {
    els.palInput.value = ''
  }
  els.palette.hidden = false
  hgRenderPalette(els, state)
  els.palInput?.focus()
}

function hgClearTimers(state: HgState): void {
  if (state.slowTimer !== null) {
    clearInterval(state.slowTimer)
    state.slowTimer = null
  }
  if (state.clockTimer !== null) {
    clearInterval(state.clockTimer)
    state.clockTimer = null
  }
  if (state.burstStreakTimer !== null) {
    clearTimeout(state.burstStreakTimer)
    state.burstStreakTimer = null
  }
  if (state.gliderTimer !== null) {
    clearTimeout(state.gliderTimer)
    state.gliderTimer = null
  }
}

export function setupHangouts(event: Event): (() => void) | void {
  const root = event.target as HangoutsRoot
  const payload = hgReadPayload()

  const controller = new AbortController()
  const { signal } = controller

  const persisted = hgLoadPersisted()
  const rooms =
    Array.isArray(persisted.rooms) && persisted.rooms.length > 0
      ? persisted.rooms
      : payload.rooms.map((r) => ({
          ...r,
          viewers: [...r.viewers],
          topics: [...r.topics],
          queue: r.queue.map((q) => ({ ...q })),
          polls: r.polls.map((p) => ({
            ...p,
            options: p.options.map((o) => ({ ...o }))
          })),
          moments: r.moments.map((m) => ({ ...m })),
          messages: r.messages.map((m) => ({
            ...m,
            reactions: { ...m.reactions }
          }))
        }))

  const routeRoomId = root.dataset.roomId
  const isRouteRoom = root.dataset.routeRoom === 'true'
  const hashId = location.hash.replace('#', '')
  const activeRoomId =
    routeRoomId && rooms.some((r) => r.id === routeRoomId)
      ? routeRoomId
      : rooms.some((r) => r.id === hashId)
        ? hashId
        : (rooms[0]?.id ?? 'rm-lofi')
  const initialVibe = (root.dataset.vibeFilter || 'all') as VibeFilter
  const rawLayout = root.dataset.layout
  const initialLayout: LayoutMode =
    rawLayout === 'below' || rawLayout === 'cinema' ? rawLayout : 'side'
  const rawStageTab = root.dataset.stageTab
  const initialStageTab: StageTab =
    rawStageTab === 'queue' || rawStageTab === 'polls' || rawStageTab === 'moments'
      ? rawStageTab
      : 'overview'
  const rawChatTab = root.dataset.chatTab
  const initialChatTab: ChatTab =
    rawChatTab === 'people' || rawChatTab === 'queue' ? rawChatTab : 'chat'

  const state: HgState = {
    payload,
    rooms,
    savedRooms: new Set(persisted.savedRooms ?? ['rm-lofi', 'rm-iss']),
    prefs: {
      showCard: persisted.prefs?.showCard ?? true,
      bursts: persisted.prefs?.bursts ?? true,
      compact: persisted.prefs?.compact ?? false,
      autoSpoiler: persisted.prefs?.autoSpoiler ?? true,
      myMood: persisted.prefs?.myMood ?? 'Listening'
    },
    pollVotes: persisted.pollVotes ?? {},
    queueVotes: new Set(persisted.queueVotes ?? []),
    activeRoomId,
    vibeFilter: initialVibe,
    roomQuery: '',
    layout: initialLayout,
    stageTab: initialStageTab,
    chatTab: initialChatTab,
    tunedIn: false,
    playing: true,
    syncedElapsedOffset: 0,
    admin: false,
    lightsDim: false,
    spoilerMode: false,
    replyToId: null,
    pinDismissed: new Set(),
    revealedSpoilers: new Set(),
    emojiCat: 'React',
    slowRemaining: 0,
    slowTimer: null,
    clockTimer: null,
    burstStreak: 0,
    burstStreakTimer: null,
    gliderTimer: null,
    palIdx: 0
  }

  const els = hgQueryElements(root)
  const rt: HangoutsRuntime = { root, els, state }
  root.__hangoutsRt = rt
  const resizeObserver = new ResizeObserver(() => hgMoveLayoutGlider(els))
  if (els.layoutTabsEl) {
    resizeObserver.observe(els.layoutTabsEl)
  }

  state.clockTimer = setInterval(() => {
    if (!root.isConnected) {
      controller.abort()
      return
    }
    if (!state.playing) {
      return
    }
    const r = hgGetRoom(state)
    if (r.intermission) {
      return
    }
    r.elapsedSec = (r.elapsedSec + 1) % Math.max(1, r.durationSec)
    if (els.tlTime) {
      els.tlTime.textContent = hgFormatTs(r.elapsedSec)
    }
    if (els.tlFill) {
      const ratio = r.durationSec > 0 ? Math.min(1, r.elapsedSec / r.durationSec) : 0
      els.tlFill.style.transform = `scaleX(${ratio})`
    }
    if (els.tlRail) {
      els.tlRail.setAttribute('aria-valuenow', String(Math.floor(r.elapsedSec)))
    }
  }, 1000)

  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as HTMLElement | null
      if (
        target &&
        !target.closest(`.${overlaysCss.popover}`) &&
        !target.closest('#hg-emoji-picker-btn') &&
        !target.closest('#hg-prefs-trigger')
      ) {
        hgClosePopovers(els)
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (ev) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault()
        hgOpenPalette(els, state)
        return
      }

      if (ev.key === 'Escape') {
        if (els.palette && !els.palette.hidden) {
          els.palette.hidden = true
          return
        }
        if (els.ytLinkModal && !els.ytLinkModal.hidden) {
          els.ytLinkModal.hidden = true
          return
        }
        if (els.createRoomModal && !els.createRoomModal.hidden) {
          els.createRoomModal.hidden = true
          return
        }
        if (els.pollModal && !els.pollModal.hidden) {
          els.pollModal.hidden = true
          return
        }
        hgClosePopovers(els)
        hgCloseDrawers(els)
        return
      }

      const active = document.activeElement as HTMLElement | null
      const typing =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT')
      if (typing) {
        return
      }

      const key = ev.key.toLowerCase()
      if (key === 'l') {
        hgToggleLights(els, state)
      } else if (key === 'f') {
        hgToggleZen(els, state)
      } else if (key === 'm') {
        hgMarkMoment(els, state)
      } else if (key === 'c') {
        els.chatInput?.focus()
      }
    },
    { signal }
  )

  window.addEventListener(
    'resize',
    () => {
      hgMoveLayoutGlider(els)
    },
    { passive: true, signal }
  )

  document.addEventListener(
    'hangouts:seek-delta',
    (ev) => {
      const deltaSec = (ev as CustomEvent<{ deltaSec?: number }>).detail
        ?.deltaSec
      if (typeof deltaSec !== 'number') return
      const r = hgGetRoom(state)
      hgJumpToSec(els, state, r.elapsedSec + deltaSec)
    },
    { signal }
  )

  hgMoveLayoutGlider(els)
  const gliderRaf = requestAnimationFrame(() => hgMoveLayoutGlider(els))

  return () => {
    controller.abort()
    cancelAnimationFrame(gliderRaf)
    hgClearTimers(state)
    resizeObserver.disconnect()
    if (root.__hangoutsRt === rt) {
      delete root.__hangoutsRt
    }
  }
}

export function handleInput(ev: Event): void {
  const rt = getHangoutsRt()
  const target = ev.target as HTMLInputElement | null
  if (!rt || !target) return
  const { els, state } = rt
  if (target === els.roomSearchInput) {
    state.roomQuery = target.value
    hgRenderRooms(els, state)
  } else if (target === els.ytUrlInput) {
    const id = hgParseYouTubeId(target.value)
    if (els.ytParsePreview) {
      els.ytParsePreview.textContent = id
        ? `Ready to load YouTube ID: ${id}`
        : 'Paste any YouTube watch, live, embed, or share URL.'
    }
  } else if (target === els.palInput) {
    state.palIdx = 0
    hgRenderPalette(els, state)
  }
}

export function handleChange(ev: Event): void {
  const rt = getHangoutsRt()
  const target = ev.target as HTMLInputElement | HTMLSelectElement | null
  if (!rt || !target) return
  const { els, state } = rt
  if (target === els.myMoodSelect) {
    const next = target.value as PresenceMood
    if (state.payload.moods.includes(next)) {
      state.prefs.myMood = next
      hgPersist(state)
      hgRenderPeople(els, state)
      hgToast(`Status set to ${next}`)
    }
  } else if (target === els.adminSlowSelect) {
    const r = hgGetRoom(state)
    r.slowMode = Number(target.value)
    hgPersist(state)
    hgRenderChat(els, state, false)
  } else if (target === els.prefShowCard || target === els.roomVisToggle) {
    state.prefs.showCard = Boolean((target as HTMLInputElement).checked)
    hgPersist(state)
    hgAllPresenceSync(els, state)
  } else if (target === els.prefBursts) {
    state.prefs.bursts = Boolean((target as HTMLInputElement).checked)
    hgPersist(state)
    hgSyncPrefs(els, state)
  } else if (target === els.prefCompactChat) {
    state.prefs.compact = Boolean((target as HTMLInputElement).checked)
    hgPersist(state)
    hgSyncPrefs(els, state)
  } else if (target === els.prefSpoilers) {
    state.prefs.autoSpoiler = Boolean((target as HTMLInputElement).checked)
    hgPersist(state)
    hgRenderChat(els, state, false)
  }
}

export function handleSubmit(ev: Event): void {
  const rt = getHangoutsRt()
  const form = ev.target as HTMLFormElement | null
  if (!rt || !form) return
  const { els, state } = rt

  if (form === els.chatForm) {
    ev.preventDefault()
    if (state.slowRemaining > 0) return
    const text = (els.chatInput?.value ?? '').trim()
    if (!text) return
    const r = hgGetRoom(state)
    if (r.emojiOnly && !hgIsEmojiOnly(text)) {
      hgToast('This room is in emoji-only mode')
      return
    }
    r.messages.push({
      id: `m-${Date.now()}`,
      authorId: state.payload.currentUserId,
      time: hgNowClock(),
      text,
      spoiler: state.spoilerMode || undefined,
      replyTo: state.replyToId,
      reactions: {}
    })
    if (els.chatInput) els.chatInput.value = ''
    state.replyToId = null
    if (els.replyPreview) els.replyPreview.hidden = true
    hgPersist(state)
    hgRenderChat(els, state, true)
    if (r.slowMode > 0) hgStartSlowCooldown(els, state, r.slowMode)
    return
  }

  if (form === els.queueAddForm) {
    ev.preventDefault()
    const ytId = hgParseYouTubeId(els.queueUrlInput?.value ?? '')
    if (!ytId) {
      hgToast('Paste a valid YouTube URL or 11-character ID')
      return
    }
    const r = hgGetRoom(state)
    const me = hgGetMember(state, state.payload.currentUserId)
    const title = (els.queueTitleInput?.value ?? '').trim() || `Video ${ytId}`
    r.queue.push({
      id: `q-${Date.now()}`,
      title,
      ytId,
      by: me.name,
      duration: 'Queued',
      thumb: r.thumb,
      votes: 1
    })
    if (els.queueUrlInput) els.queueUrlInput.value = ''
    if (els.queueTitleInput) els.queueTitleInput.value = ''
    hgPersist(state)
    hgRenderQueue(els, state)
    hgToast('Added to Up Next')
    return
  }

  if (form === els.stageNoteForm) {
    ev.preventDefault()
    const val = (els.stageNoteInput?.value ?? '').trim()
    if (!val) return
    hgMarkMoment(els, state, val)
    if (els.stageNoteInput) els.stageNoteInput.value = ''
    return
  }

  if (form === els.ytLinkForm) {
    ev.preventDefault()
    const ytId = hgParseYouTubeId(els.ytUrlInput?.value ?? '')
    if (!ytId) {
      hgToast('Invalid YouTube URL')
      return
    }
    const r = hgGetRoom(state)
    r.ytId = ytId
    r.nocookie = Boolean(els.ytNocookieChk?.checked)
    if (els.ytNoteInput?.value.trim()) {
      r.intermissionNote = els.ytNoteInput.value.trim()
    }
    if (els.ytLinkModal) els.ytLinkModal.hidden = true
    hgStopEmbed(els, state)
    hgPersist(state)
    hgRenderAll(els, state, false)
    hgToast('Screening stream updated')
    return
  }

  if (form === els.createRoomForm) {
    ev.preventDefault()
    const name = (els.crName?.value ?? '').trim()
    const ytId = hgParseYouTubeId(els.crYtUrl?.value ?? '')
    if (!name || !ytId) {
      hgToast('Enter a room name and valid YouTube URL')
      return
    }
    const vibe = (els.crVibe?.value ?? 'Music') as RoomVibe
    const slowMode = Number(els.crSlow?.value ?? 0)
    const id = `rm-${Date.now()}`
    const presetMatch = state.payload.presets.find((p) => p.id === ytId)
    state.rooms.unshift({
      id,
      name,
      vibe,
      status: 'live',
      hostId: state.payload.currentUserId,
      ytId,
      nocookie: true,
      thumb:
        presetMatch?.thumb ??
        'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80',
      nowPlaying: presetMatch?.label ?? `Live screening · ${ytId}`,
      durationSec: 3600,
      elapsedSec: 0,
      startedLabel: 'Just started',
      desc:
        (els.crDesc?.value ?? '').trim() ||
        'Open screening room started by you.',
      pinned: 'Welcome in! Suggest what to queue next.',
      intermission: false,
      intermissionNote: 'Back in a moment.',
      slowMode,
      emojiOnly: false,
      viewers: [state.payload.currentUserId],
      quietCount: 0,
      topics: [vibe.toLowerCase(), 'community'],
      queue: [],
      polls: [],
      moments: [],
      messages: [
        {
          id: `sys-${Date.now()}`,
          text: `${name} is now open`,
          system: true
        }
      ]
    })
    state.savedRooms.add(id)
    if (els.createRoomModal) els.createRoomModal.hidden = true
    els.createRoomForm?.reset()
    hgPersist(state)
    hgOpenRoom(els, state, id)
    hgToast('Room opened')
    return
  }

  if (form === els.pollForm) {
    ev.preventDefault()
    const q = (els.pollQ?.value ?? '').trim()
    const lines = (els.pollOpts?.value ?? '')
      .split(HG_NEWLINE_RE)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4)
    if (!q || lines.length < 2) {
      hgToast('Provide a question and at least 2 options')
      return
    }
    const r = hgGetRoom(state)
    r.polls.unshift({
      id: `pl-${Date.now()}`,
      question: q,
      options: lines.map((label) => ({ label, votes: 0 }))
    })
    if (els.pollModal) els.pollModal.hidden = true
    els.pollForm?.reset()
    hgPersist(state)
    hgRenderPolls(els, state)
    hgToast('Poll posted')
  }
}

export function handleClick(ev: Event): void {
  const rt = getHangoutsRt()
  if (!rt) return
  const { root, els, state } = rt
  const target = ev.target as HTMLElement
  if (target.closest('#hg-tl-rail') && !target.closest('[data-jump-sec]')) {
    const rect = els.tlRail?.getBoundingClientRect()
    if (rect && rect.width > 0) {
      const ratio = Math.min(
        1,
        Math.max(0, ((ev as MouseEvent).clientX - rect.left) / rect.width)
      )
      const r = hgGetRoom(state)
      hgJumpToSec(els, state, ratio * r.durationSec)
    }
    return
  }
  const openRoom = target.closest<HTMLElement>('[data-open-room]')
      if (openRoom?.dataset.openRoom && !(openRoom instanceof HTMLAnchorElement)) {
        hgOpenRoom(els, state, openRoom.dataset.openRoom)
        return
      }

      const vibeBtn = target.closest<HTMLElement>('[data-vibe-filter]')
      if (vibeBtn?.dataset.vibeFilter && !(vibeBtn instanceof HTMLAnchorElement)) {
        state.vibeFilter = vibeBtn.dataset.vibeFilter as VibeFilter
        for (const el of root.querySelectorAll<HTMLElement>('[data-vibe-filter]')) {
          const active = el.dataset.vibeFilter === state.vibeFilter
          el.dataset.active = String(active)
          el.setAttribute('aria-selected', String(active))
        }
        hgRenderRooms(els, state)
        return
      }

      const layoutBtn = target.closest<HTMLElement>('[data-set-layout]')
      if (layoutBtn?.dataset.setLayout) {
        if (layoutBtn instanceof HTMLAnchorElement) return
        hgSwitchLayout(els, state, layoutBtn.dataset.setLayout as LayoutMode)
        return
      }

      const stageTabBtn = target.closest<HTMLElement>('[data-stage-tab]')
      if (stageTabBtn?.dataset.stageTab) {
        if (stageTabBtn instanceof HTMLAnchorElement) return
        state.stageTab = stageTabBtn.dataset.stageTab as StageTab
        for (const el of root.querySelectorAll<HTMLElement>('[data-stage-tab]')) {
          el.dataset.active = String(el.dataset.stageTab === state.stageTab)
        }
        if (els.stagePanelOverview) {
          els.stagePanelOverview.hidden = state.stageTab !== 'overview'
        }
        if (els.stagePanelQueue) {
          els.stagePanelQueue.hidden = state.stageTab !== 'queue'
        }
        if (els.stagePanelPolls) {
          els.stagePanelPolls.hidden = state.stageTab !== 'polls'
        }
        if (els.stagePanelMoments) {
          els.stagePanelMoments.hidden = state.stageTab !== 'moments'
        }
        return
      }

      const chatTabBtn = target.closest<HTMLElement>('[data-chat-tab]')
      if (chatTabBtn?.dataset.chatTab) {
        if (chatTabBtn instanceof HTMLAnchorElement) return
        hgSwitchChatTab(els, state, chatTabBtn.dataset.chatTab as ChatTab)
        return
      }

      const jumpSecBtn = target.closest<HTMLElement>('[data-jump-sec]')
      if (jumpSecBtn?.dataset.jumpSec) {
        hgJumpToSec(els, state, Number(jumpSecBtn.dataset.jumpSec))
        return
      }

      const jumpTsBtn = target.closest<HTMLElement>('[data-jump-ts]')
      if (jumpTsBtn?.dataset.jumpTs) {
        const sec = hgParseTs(jumpTsBtn.dataset.jumpTs)
        if (sec !== null) {
          hgJumpToSec(els, state, sec)
        }
        return
      }

      const delMomentBtn = target.closest<HTMLElement>('[data-del-moment]')
      if (delMomentBtn?.dataset.delMoment) {
        const r = hgGetRoom(state)
        r.moments = r.moments.filter((m) => m.id !== delMomentBtn.dataset.delMoment)
        hgPersist(state)
        hgRenderTimeline(els, state)
        hgRenderOverview(els, state)
        hgRenderMoments(els, state)
        return
      }

      const rxBtn = target.closest<HTMLElement>('[data-send-reaction]')
      if (rxBtn?.dataset.sendReaction) {
        hgSpawnReaction(els, state, rxBtn.dataset.sendReaction)
        return
      }

      const msgRx = target.closest<HTMLElement>('[data-react-msg]')
      if (msgRx?.dataset.reactMsg) {
        const [msgId, emoji] = msgRx.dataset.reactMsg.split('|')
        const r = hgGetRoom(state)
        const msg = r.messages.find((m) => m.id === msgId)
        if (msg && emoji) {
          msg.reactions = msg.reactions ?? {}
          msg.reactions[emoji] = (msg.reactions[emoji] ?? 0) + 1
          hgPersist(state)
          hgRenderChat(els, state, false)
        }
        return
      }

      const replyBtn = target.closest<HTMLElement>('[data-reply-msg]')
      if (replyBtn?.dataset.replyMsg) {
        const r = hgGetRoom(state)
        const targetMsg = r.messages.find((m) => m.id === replyBtn.dataset.replyMsg)
        if (targetMsg) {
          state.replyToId = targetMsg.id
          if (els.replyPreview && els.replyPreviewText) {
            els.replyPreview.hidden = false
            els.replyPreviewText.textContent = `Replying to ${hgGetMember(state, targetMsg.authorId).name}: ${targetMsg.text.slice(0, 48)}`
          }
          els.chatInput?.focus()
        }
        return
      }

      const revealBtn = target.closest<HTMLElement>('[data-reveal-spoiler]')
      if (revealBtn?.dataset.revealSpoiler) {
        state.revealedSpoilers.add(revealBtn.dataset.revealSpoiler)
        hgRenderChat(els, state, false)
        return
      }

      const pinBtn = target.closest<HTMLElement>('[data-pin-msg]')
      if (pinBtn?.dataset.pinMsg) {
        const r = hgGetRoom(state)
        const msg = r.messages.find((m) => m.id === pinBtn.dataset.pinMsg)
        if (msg) {
          r.pinned = msg.text
          state.pinDismissed.delete(r.id)
          hgPersist(state)
          hgRenderChat(els, state, false)
          hgToast('Pinned host note')
        }
        return
      }

      const delMsgBtn = target.closest<HTMLElement>('[data-del-msg]')
      if (delMsgBtn?.dataset.delMsg) {
        const r = hgGetRoom(state)
        r.messages = r.messages.filter((m) => m.id !== delMsgBtn.dataset.delMsg)
        hgPersist(state)
        hgRenderChat(els, state, false)
        return
      }

      const voteQueueBtn = target.closest<HTMLElement>('[data-vote-queue]')
      if (voteQueueBtn?.dataset.voteQueue) {
        const r = hgGetRoom(state)
        const key = `${r.id}:${voteQueueBtn.dataset.voteQueue}`
        if (state.queueVotes.has(key)) {
          state.queueVotes.delete(key)
        } else {
          state.queueVotes.add(key)
        }
        hgPersist(state)
        hgRenderQueue(els, state)
        return
      }

      const playQueueBtn = target.closest<HTMLElement>('[data-play-queue]')
      if (playQueueBtn?.dataset.playQueue) {
        const r = hgGetRoom(state)
        const item = r.queue.find((q) => q.id === playQueueBtn.dataset.playQueue)
        if (item) {
          r.ytId = item.ytId
          r.nowPlaying = item.title
          r.thumb = item.thumb
          r.elapsedSec = 0
          hgStopEmbed(els, state)
          hgPersist(state)
          hgRenderAll(els, state, false)
          hgToast(`Loaded: ${item.title}`)
        }
        return
      }

      const delQueueBtn = target.closest<HTMLElement>('[data-del-queue]')
      if (delQueueBtn?.dataset.delQueue) {
        const r = hgGetRoom(state)
        r.queue = r.queue.filter((q) => q.id !== delQueueBtn.dataset.delQueue)
        hgPersist(state)
        hgRenderQueue(els, state)
        return
      }

      const pollVoteBtn = target.closest<HTMLElement>('[data-vote-poll]')
      if (pollVoteBtn?.dataset.votePoll) {
        const [pollId, idxStr] = pollVoteBtn.dataset.votePoll.split('|')
        const r = hgGetRoom(state)
        const key = `${r.id}:${pollId}`
        state.pollVotes[key] = Number(idxStr)
        hgPersist(state)
        hgRenderPolls(els, state)
        hgToast('Vote recorded')
        return
      }

      const memberBtn = target.closest<HTMLElement>('[data-open-member]')
      if (memberBtn?.dataset.openMember) {
        hgOpenMemberCard(els, state, memberBtn.dataset.openMember, memberBtn)
        return
      }

      const copyHandle = target.closest<HTMLElement>('[data-copy-handle]')
      if (copyHandle?.dataset.copyHandle) {
        void navigator.clipboard?.writeText(copyHandle.dataset.copyHandle)
        hgToast(`Copied ${copyHandle.dataset.copyHandle}`)
        return
      }

      const emojiCatBtn = target.closest<HTMLElement>('[data-emoji-cat]')
      if (emojiCatBtn?.dataset.emojiCat) {
        state.emojiCat = emojiCatBtn.dataset.emojiCat as EmojiCategory
        hgRenderEmojiPicker(els, state)
        return
      }

      const pickEmojiBtn = target.closest<HTMLElement>('[data-pick-emoji]')
      if (pickEmojiBtn?.dataset.pickEmoji && els.chatInput) {
        els.chatInput.value += pickEmojiBtn.dataset.pickEmoji
        els.chatInput.focus()
        return
      }

      const ytPresetBtn = target.closest<HTMLElement>('[data-yt-preset]')
      if (ytPresetBtn?.dataset.ytPreset && els.ytUrlInput) {
        els.ytUrlInput.value = `https://www.youtube.com/watch?v=${ytPresetBtn.dataset.ytPreset}`
        els.ytUrlInput.dispatchEvent(new Event('input'))
        return
      }

      const palBtn = target.closest<HTMLElement>('[data-pal-idx]')
      if (palBtn?.dataset.palIdx) {
        const q = (els.palInput?.value ?? '').trim().toLowerCase()
        const cmds = hgBuildCommands(els, state).filter(
          (c) => !q || `${c.label} ${c.meta}`.toLowerCase().includes(q)
        )
        const picked = cmds[Number(palBtn.dataset.palIdx)]
        if (picked) {
          if (els.palette) {
            els.palette.hidden = true
          }
          picked.run()
        }
        return
      }

      if (target.closest('[data-dismiss-pin]')) {
        state.pinDismissed.add(hgGetRoom(state).id)
        hgRenderChat(els, state, false)
        return
      }

      if (target.closest('#hg-cancel-reply-btn')) {
        state.replyToId = null
        if (els.replyPreview) {
          els.replyPreview.hidden = true
        }
        return
      }

      if (target.closest('#hg-tune-in-btn')) {
        hgLoadEmbed(els, state, hgGetRoom(state))
        return
      }

      if (target.closest('#hg-reload-embed-btn')) {
        hgStopEmbed(els, state)
        return
      }

      if (target.closest('#hg-sync-play-btn')) {
        state.playing = !state.playing
        hgRenderTimeline(els, state)
        return
      }

      if (target.closest('#hg-resync-btn')) {
        state.syncedElapsedOffset = 0
        state.playing = true
        hgRenderTimeline(els, state)
        hgToast('Synced with room clock')
        return
      }

      if (target.closest('#hg-mark-moment-btn')) {
        hgMarkMoment(els, state)
        return
      }

      if (target.closest('#hg-stage-viewers-btn')) {
        hgSwitchChatTab(els, state, 'people')
        document.dispatchEvent(
          new CustomEvent('window:toggle-aside', { detail: { open: true } })
        )
        return
      }

      if (target.closest('#hg-lights-btn')) {
        hgToggleLights(els, state)
        return
      }

      if (target.closest('#hg-admin-mode-btn')) {
        hgToggleAdmin(els, state)
        return
      }

      if (target.closest('#hg-toggle-bursts-btn')) {
        state.prefs.bursts = !state.prefs.bursts
        hgPersist(state)
        hgSyncPrefs(els, state)
        return
      }

      if (target.closest('#hg-save-room-btn')) {
        const r = hgGetRoom(state)
        if (state.savedRooms.has(r.id)) {
          state.savedRooms.delete(r.id)
          hgToast('Removed from Saved')
        } else {
          state.savedRooms.add(r.id)
          hgToast('Saved room')
        }
        hgPersist(state)
        hgRenderTheater(els, state)
        hgRenderRooms(els, state)
        return
      }

      if (target.closest('#hg-copy-invite-btn')) {
        void navigator.clipboard?.writeText(location.href)
        hgToast('Invite link copied')
        return
      }

      if (target.closest('#hg-spoiler-toggle-btn')) {
        state.spoilerMode = !state.spoilerMode
        els.spoilerToggleBtn?.setAttribute('aria-pressed', String(state.spoilerMode))
        if (els.spoilerActiveHint) {
          els.spoilerActiveHint.hidden = !state.spoilerMode
        }
        return
      }

      if (target.closest('#hg-emoji-picker-btn')) {
        const open = Boolean(els.emojiPopover?.hidden)
        hgClosePopovers(els)
        if (open && els.emojiPopover && els.emojiPickerBtn) {
          hgRenderEmojiPicker(els, state)
          const rect = els.emojiPickerBtn.getBoundingClientRect()
          els.emojiPopover.hidden = false
          els.emojiPopover.style.left = `${Math.min(window.innerWidth - 280, Math.max(12, rect.left - 180))}px`
          els.emojiPopover.style.bottom = `${window.innerHeight - rect.top + 8}px`
          els.emojiPickerBtn.setAttribute('aria-expanded', 'true')
        }
        return
      }

      if (target.closest('#hg-prefs-trigger')) {
        const open = Boolean(els.prefsPopover?.hidden)
        hgClosePopovers(els)
        if (open && els.prefsPopover && els.prefsTrigger) {
          els.prefsPopover.hidden = false
          els.prefsTrigger.setAttribute('aria-expanded', 'true')
        }
        return
      }

      if (target.closest('[data-action="create-room"]')) {
        if (els.createRoomModal) {
          els.createRoomModal.hidden = false
          els.crName?.focus()
        }
        return
      }

      if (target.closest('[data-action="close-create-room"]')) {
        if (els.createRoomModal) {
          els.createRoomModal.hidden = true
        }
        return
      }

      if (
        target.closest('#hg-open-yt-modal-btn') ||
        target.closest('[data-action="open-yt-modal"]')
      ) {
        const r = hgGetRoom(state)
        if (els.ytUrlInput) {
          els.ytUrlInput.value = `https://www.youtube.com/watch?v=${r.ytId}`
        }
        if (els.ytNoteInput) {
          els.ytNoteInput.value = r.intermissionNote
        }
        if (els.ytNocookieChk) {
          els.ytNocookieChk.checked = r.nocookie
        }
        if (els.ytLinkModal) {
          els.ytLinkModal.hidden = false
        }
        return
      }

      if (target.closest('[data-action="close-yt-modal"]')) {
        if (els.ytLinkModal) {
          els.ytLinkModal.hidden = true
        }
        return
      }

      if (
        target.closest('#hg-admin-intermission-btn') ||
        target.closest('#hg-end-intermission-btn')
      ) {
        const r = hgGetRoom(state)
        r.intermission = !r.intermission
        hgPersist(state)
        hgRenderRooms(els, state)
        hgRenderTheater(els, state)
        return
      }

      if (target.closest('#hg-admin-emoji-only-btn')) {
        const r = hgGetRoom(state)
        r.emojiOnly = !r.emojiOnly
        hgPersist(state)
        hgRenderTheater(els, state)
        hgRenderChat(els, state, false)
        return
      }

      if (target.closest('#hg-admin-poll-btn')) {
        if (els.pollModal) {
          els.pollModal.hidden = false
          els.pollQ?.focus()
        }
        return
      }

      if (target.closest('[data-action="close-poll-modal"]')) {
        if (els.pollModal) {
          els.pollModal.hidden = true
        }
        return
      }

      if (target.closest('#hg-admin-clear-chat-btn')) {
        const r = hgGetRoom(state)
        r.messages = [{ id: `sys-${Date.now()}`, text: 'Chat cleared by host', system: true }]
        hgPersist(state)
        hgRenderChat(els, state, false)
        return
      }

      if (target === els.palette) {
        els.palette.hidden = true
        return
      }

      if (
        target === els.ytLinkModal ||
        target === els.createRoomModal ||
        target === els.pollModal
      ) {
        ;(target as HTMLElement).hidden = true
        return
      }

    hgClosePopovers(els)
}

function hgAllPresenceSync(els: HgElements, state: HgState): void {
  hgSyncPrefs(els, state)
  hgRenderPeople(els, state)
  hgRenderTheater(els, state)
  hgRenderRooms(els, state)
}

function hgSwitchChatTab(
  els: HgElements,
  state: HgState,
  tab: ChatTab
): void {
  state.chatTab = tab
  for (const el of els.root.querySelectorAll<HTMLElement>('[data-chat-tab]')) {
    el.dataset.active = String(el.dataset.chatTab === tab)
  }
  if (els.chatPanelChat) {
    els.chatPanelChat.hidden = tab !== 'chat'
  }
  if (els.chatPanelPeople) {
    els.chatPanelPeople.hidden = tab !== 'people'
  }
  if (els.chatPanelQueue) {
    els.chatPanelQueue.hidden = tab !== 'queue'
  }
}
