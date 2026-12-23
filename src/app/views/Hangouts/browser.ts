import confetti from 'canvas-confetti'

type VibeFilter = 'all' | 'Live' | 'Music' | 'Nature' | 'Talk'
type RoomVibe = 'Live' | 'Music' | 'Nature' | 'Talk'
type LayoutMode = 'side' | 'below' | 'cinema'
type StageTab = 'about' | 'queue' | 'polls' | 'notes'
type ChatTab = 'chat' | 'people' | 'queue'
type EmojiCategory = 'React' | 'Cozy' | 'Symbols'

interface Member {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

interface QueueItem {
  id: string
  title: string
  ytId: string
  by: string
  votes: number
}

interface PollOption {
  label: string
  votes: number
}

interface Poll {
  id: string
  question: string
  options: PollOption[]
}

interface ChatMessage {
  id: string
  authorId?: string
  time?: string
  text: string
  spoiler?: boolean
  replyTo?: string | null
  reactions?: Record<string, number>
  system?: boolean
}

interface RoomNote {
  id: string
  text: string
  at: string
}

interface HangoutRoom {
  id: string
  name: string
  vibe: RoomVibe
  status: 'live' | 'replay'
  hostId: string
  ytId: string
  nocookie: boolean
  thumb: string
  desc: string
  pinned: string
  intermission: boolean
  intermissionNote: string
  slowMode: number
  emojiOnly: boolean
  viewers: string[]
  quietCount: number
  tags: string[]
  queue: QueueItem[]
  polls: Poll[]
  messages: ChatMessage[]
  notes: RoomNote[]
}

interface HangoutPrefs {
  showCard: boolean
  bursts: boolean
  compact: boolean
  autoSpoiler: boolean
}

interface PersistedHangoutState {
  rooms?: HangoutRoom[]
  savedRooms?: string[]
  prefs?: Partial<HangoutPrefs>
}

interface HangoutState {
  rooms: HangoutRoom[]
  savedRooms: Set<string>
  prefs: HangoutPrefs
  pollVotes: Record<string, number>
  queueVotes: Set<string>
  activeRoomId: string
  vibeFilter: VibeFilter
  roomQuery: string
  layout: LayoutMode
  stageTab: StageTab
  chatTab: ChatTab
  tunedIn: boolean
  admin: boolean
  lightsDim: boolean
  spoilerMode: boolean
  replyToId: string | null
  pinDismissed: Set<string>
  revealedSpoilers: Set<string>
  emojiCat: EmojiCategory
  slowRemaining: number
  slowTimer: ReturnType<typeof setInterval> | null
  burstStreak: number
  burstStreakTimer: ReturnType<typeof setTimeout> | null
  gliderTimer: ReturnType<typeof setTimeout> | null
  palIdx: number
}

interface HangoutElements {
  root: HTMLElement
  roomsPane: HTMLElement | null
  roomsList: HTMLElement | null
  roomsCount: HTMLElement | null
  roomSearchInput: HTMLInputElement | null
  adminModeBtn: HTMLButtonElement | null
  layoutTabsEl: HTMLElement | null
  layoutGlider: HTMLElement | null
  stageStatusBadge: HTMLElement | null
  stageStatusText: HTMLElement | null
  stageRoomTitle: HTMLElement | null
  lightsBtn: HTMLButtonElement | null
  zenBtn: HTMLButtonElement | null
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
  reloadEmbedBtn: HTMLButtonElement | null
  stageHostBtn: HTMLButtonElement | null
  stageHostAvatar: HTMLImageElement | null
  stageHostName: HTMLElement | null
  stageViewerCount: HTMLElement | null
  stageYtChip: HTMLElement | null
  toggleBurstsBtn: HTMLButtonElement | null
  saveRoomBtn: HTMLButtonElement | null
  adminIntermissionBtn: HTMLButtonElement | null
  adminEmojiOnlyBtn: HTMLButtonElement | null
  adminSlowSelect: HTMLSelectElement | null
  queueCountBadge: HTMLElement | null
  stagePanelAbout: HTMLElement | null
  stagePanelQueue: HTMLElement | null
  stagePanelPolls: HTMLElement | null
  stagePanelNotes: HTMLElement | null
  queueAddForm: HTMLFormElement | null
  queueUrlInput: HTMLInputElement | null
  queueTitleInput: HTMLInputElement | null
  queueList: HTMLElement | null
  stagePollsList: HTMLElement | null
  stageNoteForm: HTMLFormElement | null
  stageNoteInput: HTMLInputElement | null
  stageNotesList: HTMLElement | null
  chatPane: HTMLElement | null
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
  meVisDot: HTMLElement | null
  prefShowCard: HTMLInputElement | null
  prefBursts: HTMLInputElement | null
  prefCompactChat: HTMLInputElement | null
  prefSpoilers: HTMLInputElement | null
  drawerScrim: HTMLElement | null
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

interface PaletteCommand {
  label: string
  meta: string
  run: () => void
}

const STORAGE_KEY = 'tempo_hangout_state_v2'

const ESCAPE_HTML_RE = /[&<>"']/g
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/
const YT_WWW_RE = /^www\./
const YT_PATH_RE = /\/(?:live|embed|shorts|v)\/([a-zA-Z0-9_-]{11})/
const EMOJI_STRIP_RE =
  // oxlint-disable-next-line no-misleading-character-class -- WHY: ZWJ and variation selector must be stripped individually to detect composed emoji-only messages
  /[\s\p{Emoji_Presentation}\p{Extended_Pictographic}\u200d\ufe0f]/gu
const NEWLINE_RE = /\r?\n/

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const MEMBERS: Record<string, Member> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Late-night lo-fi host, dark UI nerd, and tea enthusiast.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Space nerds, orbital feeds, and clean browser tooling.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    bio: 'Hosting rainy Tokyo walks and indie animation nights.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Slow TV, architecture docs, and quiet background rooms.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    bio: 'Synthwave streams, zine swaps, and cinema soundtracks.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Curating Tempo watch parties and calm shared evenings.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const YT_PRESETS: Array<{ label: string; id: string }> = [
  { label: 'Lofi Girl', id: 'jfKfPfyJRdk' },
  { label: 'Synthwave Boy', id: 'MVPTGNGiI-4' },
  { label: 'Sleep Beats', id: 'DWcJFNfaw9c' },
  { label: 'NASA ISS UHD', id: 'ouv1Un1F36A' },
  { label: 'ISS 4K Live', id: 't8B3ACpcNfc' },
  { label: 'Shibuya → Shinjuku 4K', id: 'bBjLvtI_25I' },
  { label: 'Tokyo Tower Walk 4K', id: 'Lomi9pORVqk' },
  { label: 'Cosmos Laundromat', id: 'fZDPckGn8Jk' }
]

const EMOJI_CATS: Record<EmojiCategory, string[]> = {
  React: [
    '👏',
    '❤️',
    '😂',
    '✨',
    '🔥',
    '🍿',
    '🥹',
    '🎧',
    '🙌',
    '😍',
    '🤯',
    '🤩',
    '💯',
    '🫶',
    '👀',
    '😮',
    '😎',
    '🎉',
    '🫡',
    '💜',
    '💫'
  ],
  Cozy: [
    '☕',
    '🍵',
    '🌙',
    '🌧️',
    '🕯️',
    '📚',
    '🎶',
    '🎹',
    '🛋️',
    '🌃',
    '🌌',
    '⭐',
    '🌿',
    '🪐',
    '🍜',
    '🥐',
    '🎬',
    '📽️',
    '📻',
    '🎧',
    '🫶'
  ],
  Symbols: [
    '✅',
    '❓',
    '💡',
    '⚡',
    '🔔',
    '📌',
    '🚀',
    '🌍',
    '🌊',
    '🏔️',
    '🎨',
    '🧠',
    '⏳',
    '🏁',
    '💬',
    '👋',
    '👍',
    '👎',
    '🙏',
    '🤝',
    '❤️'
  ]
}

const SEED_ROOMS: HangoutRoom[] = [
  {
    id: 'rm-lofi',
    name: 'Late-Night Lo-Fi Study Theater',
    vibe: 'Music',
    status: 'live',
    hostId: 'maya',
    ytId: 'jfKfPfyJRdk',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80',
    desc: "Calm study desk companion running 24/7 lo-fi beats. Drop in quietly, share what you're working on, or leave emojis when you hit a milestone.",
    pinned:
      'Welcome in! Grab tea, keep spoilers blurred, and suggest the next room stream in Up Next.',
    intermission: false,
    intermissionNote: 'Stretch break — next set starts in 5 minutes.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['maya', 'claire', 'daniel', 'tomas'],
    quietCount: 14,
    tags: ['study', '24/7', 'calm'],
    queue: [
      {
        id: 'q1',
        title: 'Synthwave Radio — Chill Retrowave',
        ytId: 'MVPTGNGiI-4',
        by: 'Tomas Lind',
        votes: 7
      },
      {
        id: 'q2',
        title: 'Sleep Beats — Deep Ambient Night',
        ytId: 'DWcJFNfaw9c',
        by: 'Claire Moreau',
        votes: 5
      },
      {
        id: 'q3',
        title: 'Shibuya → Shinjuku 4K Walk',
        ytId: 'bBjLvtI_25I',
        by: 'Hana Sato',
        votes: 4
      }
    ],
    polls: [
      {
        id: 'pl-1',
        question: 'Switch vibes at the top of the hour?',
        options: [
          { label: 'Stay on Lo-Fi Girl', votes: 11 },
          { label: 'Swap to Synthwave Boy', votes: 7 },
          { label: 'Shinjuku 4K Night Walk', votes: 4 }
        ]
      }
    ],
    messages: [
      {
        id: 'm1',
        authorId: 'maya',
        time: '07:42',
        text: 'Doors are open — glad to have a quiet Sunday crew here.',
        reactions: { '☕': 4, '❤️': 3 }
      },
      {
        id: 'm2',
        authorId: 'daniel',
        time: '07:44',
        text: 'Working through storage schema cleanup while this loops in the background.',
        reactions: { '👏': 2 }
      },
      {
        id: 'm3',
        authorId: 'claire',
        time: '07:48',
        text: 'Love the Marquee crimson glow around the theater frame.',
        replyTo: 'maya',
        reactions: { '✨': 3 }
      },
      {
        id: 'm4',
        authorId: 'tomas',
        time: '07:53',
        text: "Ending plot twist note from last night's short: the sheep literally signs away the whole island.",
        spoiler: true,
        reactions: { '😂': 2 }
      }
    ],
    notes: [
      {
        id: 'n1',
        text: 'Great playlist energy for morning CSS polish.',
        at: '07:45'
      }
    ]
  },
  {
    id: 'rm-iss',
    name: 'Earth From Orbit — NASA Watch',
    vibe: 'Nature',
    status: 'live',
    hostId: 'daniel',
    ytId: 'ouv1Un1F36A',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
    desc: 'Official NASA 4K Ultra-HD reel from the International Space Station, plus a live ISS orbital stream queued in Up Next.',
    pinned:
      'Turn Lights Dim (L) on for the best night-side Earth contrast.',
    intermission: false,
    intermissionNote: 'Waiting for next orbital pass signal lock.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['daniel', 'maya', 'hana'],
    quietCount: 22,
    tags: ['space', '4k', 'nasa'],
    queue: [
      {
        id: 'q1',
        title: 'ISS Live 24/7 Earth & Comms',
        ytId: 't8B3ACpcNfc',
        by: 'Daniel Okafor',
        votes: 6
      }
    ],
    polls: [],
    messages: [
      {
        id: 'm1',
        authorId: 'daniel',
        time: '07:31',
        text: 'Orbital sunrise looks crisp in 4K.',
        reactions: { '🪐': 5, '✨': 4 }
      },
      {
        id: 'm2',
        authorId: 'hana',
        time: '07:39',
        text: 'The thin blue atmosphere rim looks unreal on OLED Black.',
        reactions: { '🥹': 3 }
      }
    ],
    notes: []
  },
  {
    id: 'rm-tokyo',
    name: 'Tokyo Night Walks 4K',
    vibe: 'Live',
    status: 'live',
    hostId: 'hana',
    ytId: 'bBjLvtI_25I',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
    desc: 'Unedited 4K HDR evening walk from Shibuya through Shinjuku with natural street audio — no talking, no music overlay.',
    pinned: 'Next up: Shimbashi to Tamachi past Green Tokyo Tower.',
    intermission: false,
    intermissionNote: 'Switching routes to Tokyo Tower walk.',
    slowMode: 10,
    emojiOnly: false,
    viewers: ['hana', 'tomas', 'claire'],
    quietCount: 9,
    tags: ['tokyo', 'slow-tv', 'city'],
    queue: [
      {
        id: 'q1',
        title: 'Tokyo Night Walk & Tokyo Tower',
        ytId: 'Lomi9pORVqk',
        by: 'Hana Sato',
        votes: 9
      }
    ],
    polls: [],
    messages: [
      {
        id: 'm1',
        authorId: 'hana',
        time: '07:18',
        text: 'The natural street ambiance in Omoide Yokocho is pure calm.',
        reactions: { '🌃': 3 }
      }
    ],
    notes: []
  },
  {
    id: 'rm-synth',
    name: 'Midnight Synthwave Lounge',
    vibe: 'Music',
    status: 'live',
    hostId: 'tomas',
    ytId: 'MVPTGNGiI-4',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
    desc: 'Neon analog synths and steady late-night arpeggios. Try switching to the Vapor theme for peak arcade atmosphere.',
    pinned: 'Try Vapor + Dim Lights (L) for this room.',
    intermission: false,
    intermissionNote: 'Flipping the cassette tape.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['tomas', 'daniel'],
    quietCount: 11,
    tags: ['synthwave', 'vapor', 'music'],
    queue: [],
    polls: [],
    messages: [
      {
        id: 'm1',
        authorId: 'tomas',
        time: '07:10',
        text: 'Arpeggios hitting hard right now.',
        reactions: { '🎧': 4, '🔥': 2 }
      }
    ],
    notes: []
  },
  {
    id: 'rm-cinema',
    name: 'Open Short Film Club: Cosmos Laundromat',
    vibe: 'Talk',
    status: 'replay',
    hostId: 'nina',
    ytId: 'fZDPckGn8Jk',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    desc: 'Creative Commons animated short screening by the Blender Institute, followed by relaxed spoiler-tagged discussion.',
    pinned:
      'Use the eye-slash spoiler toggle when talking about the ending!',
    intermission: false,
    intermissionNote:
      'Discussion intermission — share your favorite frame.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['nina', 'maya', 'claire', 'tomas'],
    quietCount: 6,
    tags: ['cinema', 'cc-by', 'animation'],
    queue: [],
    polls: [],
    messages: [
      {
        id: 'm1',
        authorId: 'nina',
        time: '06:55',
        text: 'Welcome to our Sunday short screening. Ten minutes long, pure magic.',
        reactions: { '🍿': 6, '🎬': 4 }
      }
    ],
    notes: []
  },
  {
    id: 'rm-sleep',
    name: 'Quiet Sleep & Rain Radio',
    vibe: 'Music',
    status: 'live',
    hostId: 'claire',
    ytId: 'DWcJFNfaw9c',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    desc: 'Soft ambient sleep stream with emoji-only mode enabled so the room stays peaceful and text-light.',
    pinned: 'Peaceful emoji reactions only in this room.',
    intermission: false,
    intermissionNote: 'Resting gently.',
    slowMode: 0,
    emojiOnly: true,
    viewers: ['claire', 'maya'],
    quietCount: 19,
    tags: ['sleep', 'emoji-only', 'ambient'],
    queue: [],
    polls: [],
    messages: [
      {
        id: 'm1',
        authorId: 'claire',
        time: '06:40',
        text: '🌙🍵✨',
        reactions: { '❤️': 4 }
      },
      {
        id: 'm2',
        authorId: 'maya',
        time: '06:49',
        text: '🌧️🕯️🎧',
        reactions: { '🥹': 3 }
      }
    ],
    notes: []
  }
]

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '').replace(
    ESCAPE_HTML_RE,
    (ch) => HTML_ESCAPE_MAP[ch] ?? ch
  )
}

function parseYouTubeId(input: string): string | null {
  const raw = input.trim()

  if (!raw) {
    return null
  }

  if (YT_ID_RE.test(raw)) {
    return raw
  }

  try {
    const parsed = new URL(
      raw.startsWith('http') ? raw : `https://${raw}`
    )
    const host = parsed.hostname.replace(YT_WWW_RE, '')

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0]
      return seg && YT_ID_RE.test(seg) ? seg : null
    }

    if (
      host.includes('youtube.com') ||
      host.includes('youtube-nocookie.com')
    ) {
      const v = parsed.searchParams.get('v')

      if (v && YT_ID_RE.test(v)) {
        return v
      }

      const match = YT_PATH_RE.exec(parsed.pathname)

      if (match?.[1]) {
        return match[1]
      }
    }
  } catch {
    return null
  }

  return null
}

function isEmojiOnlyText(str: string): boolean {
  const trimmed = str.trim()

  if (!trimmed) {
    return false
  }

  return trimmed.replace(EMOJI_STRIP_RE, '').length === 0
}

function nowClock(): string {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function cloneSeedRooms(): HangoutRoom[] {
  return SEED_ROOMS.map((r) => ({
    ...r,
    viewers: [...r.viewers],
    tags: [...r.tags],
    queue: r.queue.map((q) => ({ ...q })),
    polls: r.polls.map((pl) => ({
      ...pl,
      options: pl.options.map((o) => ({ ...o }))
    })),
    messages: r.messages.map((m) => ({
      ...m,
      reactions: { ...m.reactions }
    })),
    notes: r.notes.map((n) => ({ ...n }))
  }))
}

function emitToast(message: string): void {
  document.dispatchEvent(
    new CustomEvent('shell:toast', { detail: { message } })
  )
}

function fireConfetti(prefs: HangoutPrefs): void {
  if (
    !prefs.bursts ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }

  try {
    void confetti({
      particleCount: 42,
      spread: 64,
      origin: { y: 0.72 },
      disableForReducedMotion: true
    })
  } catch {
    return
  }
}

function queryElements(root: HTMLElement): HangoutElements {
  return {
    root,
    roomsPane: root.querySelector('#hg-rooms-pane'),
    roomsList: root.querySelector('#hg-rooms-list'),
    roomsCount: root.querySelector('#hg-rooms-count'),
    roomSearchInput: root.querySelector('#hg-room-search'),
    adminModeBtn: root.querySelector('#hg-admin-mode-btn'),
    layoutTabsEl: root.querySelector('#hg-layout-tabs'),
    layoutGlider: root.querySelector('#hg-layout-glider'),
    stageStatusBadge: root.querySelector('#hg-stage-status-badge'),
    stageStatusText: root.querySelector('#hg-stage-status-text'),
    stageRoomTitle: root.querySelector('#hg-stage-room-title'),
    lightsBtn: root.querySelector('#hg-lights-btn'),
    zenBtn: root.querySelector('#hg-zen-btn'),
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
    reloadEmbedBtn: root.querySelector('#hg-reload-embed-btn'),
    stageHostBtn: root.querySelector('#hg-stage-host-btn'),
    stageHostAvatar: root.querySelector('#hg-stage-host-avatar'),
    stageHostName: root.querySelector('#hg-stage-host-name'),
    stageViewerCount: root.querySelector('#hg-stage-viewer-count'),
    stageYtChip: root.querySelector('#hg-stage-yt-chip'),
    toggleBurstsBtn: root.querySelector('#hg-toggle-bursts-btn'),
    saveRoomBtn: root.querySelector('#hg-save-room-btn'),
    adminIntermissionBtn: root.querySelector(
      '#hg-admin-intermission-btn'
    ),
    adminEmojiOnlyBtn: root.querySelector('#hg-admin-emoji-only-btn'),
    adminSlowSelect: root.querySelector('#hg-admin-slow-select'),
    queueCountBadge: root.querySelector('#hg-queue-count-badge'),
    stagePanelAbout: root.querySelector('#hg-stage-panel-about'),
    stagePanelQueue: root.querySelector('#hg-stage-panel-queue'),
    stagePanelPolls: root.querySelector('#hg-stage-panel-polls'),
    stagePanelNotes: root.querySelector('#hg-stage-panel-notes'),
    queueAddForm: root.querySelector('#hg-queue-add-form'),
    queueUrlInput: root.querySelector('#hg-queue-url-input'),
    queueTitleInput: root.querySelector('#hg-queue-title-input'),
    queueList: root.querySelector('#hg-queue-list'),
    stagePollsList: root.querySelector('#hg-stage-polls-list'),
    stageNoteForm: root.querySelector('#hg-stage-note-form'),
    stageNoteInput: root.querySelector('#hg-stage-note-input'),
    stageNotesList: root.querySelector('#hg-stage-notes-list'),
    chatPane: root.querySelector('#hg-chat-pane'),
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
    meVisDot: root.querySelector('#hg-me-vis-dot'),
    prefShowCard: root.querySelector('#hg-pref-show-card'),
    prefBursts: root.querySelector('#hg-pref-bursts'),
    prefCompactChat: root.querySelector('#hg-pref-compact-chat'),
    prefSpoilers: root.querySelector('#hg-pref-spoilers'),
    drawerScrim: root.querySelector('#hg-scrim'),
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

function loadInitialState(): HangoutState {
  let rooms = cloneSeedRooms()
  let savedRooms = new Set<string>(['rm-lofi', 'rm-iss'])
  let prefs: HangoutPrefs = {
    showCard: true,
    bursts: true,
    compact: false,
    autoSpoiler: true
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const saved = raw
      ? (JSON.parse(raw) as PersistedHangoutState)
      : null

    if (saved && Array.isArray(saved.rooms) && saved.rooms.length > 0) {
      rooms = saved.rooms
    }

    if (saved && Array.isArray(saved.savedRooms)) {
      savedRooms = new Set(saved.savedRooms)
    }

    if (saved?.prefs) {
      prefs = { ...prefs, ...saved.prefs }
    }
  } catch {
    rooms = cloneSeedRooms()
  }

  const hashId = location.hash.replace('#', '')
  const activeRoomId = rooms.some((r) => r.id === hashId)
    ? hashId
    : (rooms[0]?.id ?? 'rm-lofi')

  return {
    rooms,
    savedRooms,
    prefs,
    pollVotes: {},
    queueVotes: new Set<string>(),
    activeRoomId,
    vibeFilter: 'all',
    roomQuery: '',
    layout: 'side',
    stageTab: 'about',
    chatTab: 'chat',
    tunedIn: false,
    admin: false,
    lightsDim: false,
    spoilerMode: false,
    replyToId: null,
    pinDismissed: new Set<string>(),
    revealedSpoilers: new Set<string>(),
    emojiCat: 'React',
    slowRemaining: 0,
    slowTimer: null,
    burstStreak: 0,
    burstStreakTimer: null,
    gliderTimer: null,
    palIdx: 0
  }
}

function persistState(state: HangoutState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        rooms: state.rooms,
        savedRooms: [...state.savedRooms],
        prefs: state.prefs
      })
    )
  } catch {
    return
  }
}

function getActiveRoom(state: HangoutState): HangoutRoom {
  return (
    state.rooms.find((r) => r.id === state.activeRoomId) ??
    state.rooms[0] ??
    cloneSeedRooms()[0]
  )
}

function getMember(id?: string): Member {
  return (id ? MEMBERS[id] : undefined) ?? MEMBERS.nina
}

function clearRuntimeTimers(state: HangoutState): void {
  if (state.slowTimer !== null) {
    clearInterval(state.slowTimer)
    state.slowTimer = null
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

function cleanupIfDetached(
  root: HTMLElement,
  state: HangoutState,
  controller: AbortController,
  resizeObserver: ResizeObserver | null
): boolean {
  if (!root.isConnected) {
    clearRuntimeTimers(state)
    resizeObserver?.disconnect()
    controller.abort()
    return true
  }

  return false
}

function syncPrefsUI(els: HangoutElements, state: HangoutState): void {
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

  els.toggleBurstsBtn?.setAttribute(
    'aria-pressed',
    String(prefs.bursts)
  )

  if (els.prefCompactChat) {
    els.prefCompactChat.checked = prefs.compact
  }

  if (els.prefSpoilers) {
    els.prefSpoilers.checked = prefs.autoSpoiler
  }

  els.meVisDot?.classList.toggle('is-hidden', !prefs.showCard)
  els.root.dataset.compact = String(prefs.compact)
}

function moveLayoutGlider(els: HangoutElements): void {
  if (!els.layoutGlider || !els.layoutTabsEl) {
    return
  }

  const active = els.layoutTabsEl.querySelector<HTMLElement>(
    '.lt-btn[data-active="true"]'
  )

  if (!active || active.offsetWidth === 0) {
    return
  }

  els.layoutGlider.style.width = `${active.offsetWidth}px`
  els.layoutGlider.style.transform = `translate3d(${active.offsetLeft - 3}px, 0, 0)`
}

function switchLayout(
  els: HangoutElements,
  state: HangoutState,
  layout: LayoutMode
): void {
  state.layout = layout
  els.root.dataset.layout = layout

  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-set-layout]'
  )) {
    if (btn.dataset.setLayout === layout) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }

  moveLayoutGlider(els)
  requestAnimationFrame(() => moveLayoutGlider(els))
}

function toggleLights(
  els: HangoutElements,
  state: HangoutState,
  force?: boolean
): void {
  state.lightsDim =
    typeof force === 'boolean' ? force : !state.lightsDim
  els.root.dataset.lights = state.lightsDim ? 'dim' : 'on'
  els.lightsBtn?.setAttribute('aria-pressed', String(state.lightsDim))
  emitToast(state.lightsDim ? 'Theater lights dimmed (L)' : 'Lights on')
}

function toggleZen(
  els: HangoutElements,
  state: HangoutState,
  force?: boolean
): void {
  const next =
    typeof force === 'boolean' ? force : els.root.dataset.zen !== 'true'
  els.root.dataset.zen = String(next)
  els.zenBtn?.setAttribute('aria-pressed', String(next))

  if (state.gliderTimer !== null) {
    clearTimeout(state.gliderTimer)
  }

  state.gliderTimer = setTimeout(() => {
    state.gliderTimer = null
    moveLayoutGlider(els)
  }, 60)
  emitToast(next ? 'Sidebar tucked (F to restore)' : 'Sidebar restored')
}

function closeDrawers(els: HangoutElements): void {
  if (els.roomsPane) {
    delete els.roomsPane.dataset.drawer
  }

  if (els.chatPane) {
    delete els.chatPane.dataset.drawer
  }

  if (els.drawerScrim) {
    els.drawerScrim.hidden = true
  }
}

function closePopovers(els: HangoutElements): void {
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

function openMemberCard(
  els: HangoutElements,
  memberId: string,
  anchorEl: HTMLElement
): void {
  const member = MEMBERS[memberId]

  if (!member || !els.memberCardPop) {
    return
  }

  closePopovers(els)
  els.memberCardPop.innerHTML = `<div class="mc-top"><img src="${escapeHtml(member.avatar)}" alt="" class="avatar${member.illus ? ' is-illus' : ''}"/><div><strong>${escapeHtml(member.name)}</strong><span>${escapeHtml(member.handle)} · ${escapeHtml(member.role)}</span></div></div><p class="mc-bio">${escapeHtml(member.bio)}</p><div class="mc-foot"><span>Compact card · no profile</span><button type="button" class="mini-pill-btn" data-copy-handle="${escapeHtml(member.handle)}">Copy</button></div>`
  els.memberCardPop.hidden = false
  const rect = anchorEl.getBoundingClientRect()
  els.memberCardPop.style.left = `${Math.min(window.innerWidth - 278, Math.max(12, rect.left))}px`
  els.memberCardPop.style.top = `${rect.bottom + 8 + 150 > window.innerHeight ? Math.max(12, rect.top - 150) : rect.bottom + 8}px`
}

function renderRooms(els: HangoutElements, state: HangoutState): void {
  if (!els.roomsList) {
    return
  }

  const q = state.roomQuery.trim().toLowerCase()
  const filtered = state.rooms.filter((r) => {
    if (state.vibeFilter !== 'all' && r.vibe !== state.vibeFilter) {
      return false
    }

    if (
      q &&
      !`${r.name} ${r.vibe} ${r.desc} ${r.tags.join(' ')}`
        .toLowerCase()
        .includes(q)
    ) {
      return false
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
            const total = r.viewers.length + r.quietCount
            const dotClass =
              r.intermission || r.status === 'replay'
                ? 'rc-live-dot is-sched'
                : 'rc-live-dot'
            return `<button type="button" class="room-card" data-open-room="${escapeHtml(r.id)}" data-active="${r.id === state.activeRoomId}"><div class="rc-thumb"><img src="${escapeHtml(r.thumb)}" alt="" loading="lazy"/><i class="${dotClass}"></i></div><div class="rc-info"><strong>${escapeHtml(r.name)}</strong><span>${escapeHtml(r.vibe)} · ${total} here</span></div></button>`
          })
          .join('')
      : '<p class="room-empty">No rooms match.</p>'
}

function stopEmbed(els: HangoutElements, state: HangoutState): void {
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

function loadYouTubeEmbed(
  els: HangoutElements,
  state: HangoutState,
  room: HangoutRoom
): void {
  if (!els.embedHost || !room.ytId) {
    return
  }

  const domain = room.nocookie
    ? 'https://www.youtube-nocookie.com'
    : 'https://www.youtube.com'
  const src = `${domain}/embed/${encodeURIComponent(room.ytId)}?autoplay=1&rel=0`
  els.embedHost.innerHTML = `<iframe src="${src}" title="${escapeHtml(room.name)}" allow="autoplay; encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
  els.embedHost.hidden = false

  if (els.screenCurtain) {
    els.screenCurtain.hidden = true
  }

  if (els.reloadEmbedBtn) {
    els.reloadEmbedBtn.hidden = false
  }

  state.tunedIn = true
}

function renderTheater(els: HangoutElements, state: HangoutState): void {
  const r = getActiveRoom(state)
  const host = getMember(r.hostId)
  const total =
    r.viewers.length + r.quietCount + (state.prefs.showCard ? 1 : 0)

  if (els.stageRoomTitle) {
    els.stageRoomTitle.textContent = r.name
  }

  if (els.stageStatusBadge && els.stageStatusText) {
    if (r.intermission) {
      els.stageStatusBadge.dataset.kind = 'intermission'
      els.stageStatusText.textContent = 'INTERMISSION'
    } else if (r.status === 'replay') {
      els.stageStatusBadge.dataset.kind = 'replay'
      els.stageStatusText.textContent = 'REPLAY PARTY'
    } else {
      els.stageStatusBadge.dataset.kind = 'live'
      els.stageStatusText.textContent = 'WATCH PARTY'
    }
  }

  if (els.curtainImg) {
    els.curtainImg.src = r.thumb
    els.curtainImg.alt = r.name
  }

  if (els.curtainKicker) {
    els.curtainKicker.textContent = r.nocookie
      ? 'PRIVACY-ENHANCED EMBED'
      : 'YOUTUBE WATCH PARTY'
  }

  if (els.curtainTitle) {
    els.curtainTitle.textContent = r.name
  }

  if (els.curtainSub) {
    els.curtainSub.textContent = r.nocookie
      ? 'Uses youtube-nocookie.com — zero tracking cookies before you click Tune in.'
      : 'Loads YouTube directly when you click Tune in.'
  }

  if (els.openYtExternal) {
    els.openYtExternal.href = `https://www.youtube.com/watch?v=${encodeURIComponent(r.ytId)}`
  }

  if (els.intermissionSlate) {
    els.intermissionSlate.hidden = !r.intermission
  }

  if (els.intermissionNote) {
    els.intermissionNote.textContent =
      r.intermissionNote ||
      'Grab tea or popcorn — next video starts in a moment.'
  }

  if (els.stageHostAvatar) {
    els.stageHostAvatar.src = host.avatar
    els.stageHostAvatar.className = host.illus
      ? 'avatar xs is-illus'
      : 'avatar xs'
  }

  if (els.stageHostName) {
    els.stageHostName.textContent = host.name
  }

  if (els.stageViewerCount) {
    els.stageViewerCount.textContent = `${total} here`
  }

  if (els.stageYtChip) {
    els.stageYtChip.textContent = `${r.nocookie ? 'youtube-nocookie' : 'youtube'} · ${r.ytId}`
  }

  els.saveRoomBtn?.setAttribute(
    'aria-pressed',
    String(state.savedRooms.has(r.id))
  )
  els.adminIntermissionBtn?.setAttribute(
    'aria-pressed',
    String(r.intermission)
  )
  els.adminEmojiOnlyBtn?.setAttribute(
    'aria-pressed',
    String(r.emojiOnly)
  )

  if (els.adminSlowSelect) {
    els.adminSlowSelect.value = String(r.slowMode || 0)
  }
}

function renderAbout(els: HangoutElements, state: HangoutState): void {
  if (!els.stagePanelAbout) {
    return
  }

  const r = getActiveRoom(state)
  const host = getMember(r.hostId)
  els.stagePanelAbout.innerHTML = `<div class="about-grid"><div class="ab-card"><h3>About this room</h3><p>${escapeHtml(r.desc)}</p><div class="ab-chips">${r.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}<span>${r.nocookie ? 'no-cookie embed' : 'standard embed'}</span></div></div><div class="ab-card"><h3>Pinned host note</h3><p>${escapeHtml(r.pinned || 'No pinned note right now.')}</p><p class="ab-host-line">Hosted by <button type="button" class="ab-host-btn" data-open-member="${escapeHtml(host.id)}">${escapeHtml(host.name)}</button></p></div></div>`
}

function renderQueue(els: HangoutElements, state: HangoutState): void {
  const r = getActiveRoom(state)

  if (els.queueCountBadge) {
    els.queueCountBadge.textContent = String(r.queue.length)
  }

  const html =
    r.queue.length > 0
      ? r.queue
          .map((q) => {
            const key = `${r.id}:${q.id}`
            const voted = state.queueVotes.has(key)
            const adminBtns = state.admin
              ? `<button type="button" class="mini-pill-btn" data-play-queue="${escapeHtml(q.id)}">Play</button><button type="button" class="q-del-btn" data-del-queue="${escapeHtml(q.id)}" aria-label="Remove from queue">×</button>`
              : ''
            return `<div class="q-card"><div class="qc-main"><strong>${escapeHtml(q.title)}</strong><span>Suggested by ${escapeHtml(q.by)} · ${escapeHtml(q.ytId)}</span></div><div class="qc-actions"><button type="button" class="q-vote" data-vote-queue="${escapeHtml(q.id)}" aria-pressed="${voted}">▲ ${q.votes + (voted ? 1 : 0)}</button>${adminBtns}</div></div>`
          })
          .join('')
      : '<p class="queue-empty">Queue is open — suggest a YouTube link above.</p>'

  if (els.queueList) {
    els.queueList.innerHTML = html
  }

  if (els.sideQueueList) {
    els.sideQueueList.innerHTML = `<div class="queue-list">${html}</div>`
  }
}

function buildPollCardHtml(
  roomId: string,
  poll: Poll,
  pollVotes: Record<string, number>
): string {
  const total = Math.max(
    0,
    poll.options.reduce((sum, o) => sum + o.votes, 0)
  )
  const picked = pollVotes[`${roomId}:${poll.id}`]
  const totalVotes = total + (picked !== undefined ? 1 : 0)
  const denom = Math.max(1, totalVotes)
  const optionsHtml = poll.options
    .map((o, idx) => {
      const votes = o.votes + (picked === idx ? 1 : 0)
      const pct = Math.round((votes / denom) * 100)
      return `<button type="button" class="poll-opt" data-vote-poll="${escapeHtml(poll.id)}|${idx}" aria-pressed="${picked === idx}"><span class="po-fill" style="width:${pct}%"></span><span class="po-lbl">${escapeHtml(o.label)}</span><span class="po-pct">${pct}%</span></button>`
    })
    .join('')

  return `<div class="poll-card"><div class="pc-head"><strong>${escapeHtml(poll.question)}</strong><span>${totalVotes} votes</span></div>${optionsHtml}</div>`
}

function renderPolls(els: HangoutElements, state: HangoutState): void {
  const r = getActiveRoom(state)

  if (els.stagePollsList) {
    els.stagePollsList.innerHTML =
      r.polls.length > 0
        ? r.polls
            .map((pl) => buildPollCardHtml(r.id, pl, state.pollVotes))
            .join('')
        : `<p class="panel-empty">No active polls yet.${state.admin ? ' Click New poll above to start one.' : ''}</p>`
  }

  if (els.miniPollSlot) {
    els.miniPollSlot.innerHTML =
      r.polls.length > 0
        ? buildPollCardHtml(r.id, r.polls[0], state.pollVotes)
        : ''
  }
}

function renderNotes(els: HangoutElements, state: HangoutState): void {
  if (!els.stageNotesList) {
    return
  }

  const r = getActiveRoom(state)
  els.stageNotesList.innerHTML =
    r.notes.length > 0
      ? r.notes
          .map(
            (n, i) =>
              `<div class="sn-item"><span>${escapeHtml(n.text)}</span><button type="button" data-del-note="${i}" aria-label="Delete note">×</button></div>`
          )
          .join('')
      : '<p class="panel-empty">Save private timestamps or quotes here.</p>'
}

function renderPeople(els: HangoutElements, state: HangoutState): void {
  const r = getActiveRoom(state)
  const total =
    r.viewers.length + r.quietCount + (state.prefs.showCard ? 1 : 0)

  if (els.peopleCountBadge) {
    els.peopleCountBadge.textContent = String(total)
  }

  if (!els.peopleList) {
    return
  }

  const rows = r.viewers
    .filter((id) => Boolean(MEMBERS[id]))
    .map((id) => {
      const m = MEMBERS[id]
      return `<button type="button" class="person-row" data-open-member="${escapeHtml(m.id)}"><img src="${escapeHtml(m.avatar)}" alt="" class="avatar sm${m.illus ? ' is-illus' : ''}"/><div><strong>${escapeHtml(m.name)}</strong><span>${id === r.hostId ? 'Host · ' : ''}${escapeHtml(m.role)}</span></div></button>`
    })

  if (state.prefs.showCard) {
    rows.unshift(
      `<button type="button" class="person-row" data-open-member="nina"><img src="${escapeHtml(MEMBERS.nina.avatar)}" alt="" class="avatar sm"/><div><strong>Nina Alvarez (you)</strong><span>${state.admin ? 'Admin mode' : 'Visible card'}</span></div></button>`
    )
  }

  const hiddenCount = r.quietCount + (state.prefs.showCard ? 0 : 1)
  els.peopleList.innerHTML = `${rows.join('')}<div class="quiet-pill">+${hiddenCount} watching quietly (opted out)</div>`
}

function renderChat(
  els: HangoutElements,
  state: HangoutState,
  scrollToBottom: boolean
): void {
  const r = getActiveRoom(state)

  if (els.pinnedMsgBar) {
    const showPin = Boolean(r.pinned) && !state.pinDismissed.has(r.id)
    els.pinnedMsgBar.hidden = !showPin

    if (showPin) {
      els.pinnedMsgBar.innerHTML = `<div><strong>PINNED BY HOST</strong>${escapeHtml(r.pinned)}</div><button type="button" data-dismiss-pin="true" aria-label="Dismiss pin">×</button>`
    }
  }

  if (els.chatModeNotice) {
    const bits: string[] = []

    if (r.emojiOnly) {
      bits.push('Emoji-only mode active')
    }

    if (r.slowMode > 0) {
      bits.push(`Slow mode: ${r.slowMode}s`)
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
          .map((m) => {
            if (m.system) {
              return `<div class="msg-row is-system">${escapeHtml(m.text)}</div>`
            }

            const author = getMember(m.authorId)
            const isHost = m.authorId === r.hostId
            const replyObj = m.replyTo
              ? r.messages.find(
                  (x) => x.id === m.replyTo || x.authorId === m.replyTo
                )
              : undefined
            const replyTxt = replyObj
              ? `${getMember(replyObj.authorId).name}: ${replyObj.text.slice(0, 48)}`
              : ''
            const revealed =
              !state.prefs.autoSpoiler ||
              state.revealedSpoilers.has(m.id)
            const reactions = m.reactions ?? {}
            const rxHtml = Object.keys(reactions)
              .filter((k) => (reactions[k] ?? 0) > 0)
              .map(
                (emoji) =>
                  `<button type="button" class="mrx" data-react-msg="${escapeHtml(m.id)}|${escapeHtml(emoji)}" aria-pressed="false">${escapeHtml(emoji)} ${reactions[emoji]}</button>`
              )
              .join('')
            const adminBtns = state.admin
              ? `<button type="button" data-pin-msg="${escapeHtml(m.id)}" title="Pin message">📌</button><button type="button" data-del-msg="${escapeHtml(m.id)}" title="Delete message">×</button>`
              : ''
            const spoilerClasses = m.spoiler
              ? ` is-spoiler${revealed ? ' is-revealed' : ''}`
              : ''
            const spoilerAttr = m.spoiler
              ? ` data-reveal-spoiler="${escapeHtml(m.id)}" title="Click to reveal spoiler"`
              : ''

            return `<div class="msg-row"><button type="button" data-open-member="${escapeHtml(author.id)}"><img src="${escapeHtml(author.avatar)}" alt="" class="avatar xs${author.illus ? ' is-illus' : ''}"/></button><div class="msg-body"><div class="msg-head"><strong data-open-member="${escapeHtml(author.id)}">${escapeHtml(author.name)}</strong>${isHost ? '<span class="host-chip">HOST</span>' : ''}<time>${escapeHtml(m.time ?? '')}</time></div>${replyTxt ? `<div class="msg-reply-ref">${escapeHtml(replyTxt)}</div>` : ''}<div class="msg-text${spoilerClasses}"${spoilerAttr}>${escapeHtml(m.text)}</div>${rxHtml ? `<div class="msg-rx-row">${rxHtml}</div>` : ''}</div><div class="msg-actions"><button type="button" data-react-msg="${escapeHtml(m.id)}|❤️" title="Love">❤️</button><button type="button" data-react-msg="${escapeHtml(m.id)}|👏" title="Clap">👏</button><button type="button" data-reply-msg="${escapeHtml(m.id)}" title="Reply">↩</button>${adminBtns}</div></div>`
          })
          .join('')
      : '<p class="chat-empty">Say hi to kick off the watch party.</p>'

  if (scrollToBottom) {
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight
  }
}

function toggleAdmin(
  els: HangoutElements,
  state: HangoutState,
  force?: boolean
): void {
  state.admin = typeof force === 'boolean' ? force : !state.admin
  els.root.dataset.admin = String(state.admin)
  els.adminModeBtn?.setAttribute('aria-pressed', String(state.admin))
  renderChat(els, state, false)
  renderQueue(els, state)
  renderPolls(els, state)
  emitToast(
    state.admin ? 'Admin controls enabled' : 'Admin controls hidden'
  )
}

function renderEmojiPicker(
  els: HangoutElements,
  state: HangoutState
): void {
  if (!els.emojiCats || !els.emojiGrid) {
    return
  }

  const cats = Object.keys(EMOJI_CATS) as EmojiCategory[]
  els.emojiCats.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" data-emoji-cat="${c}" data-active="${c === state.emojiCat}">${c}</button>`
    )
    .join('')
  els.emojiGrid.innerHTML = EMOJI_CATS[state.emojiCat]
    .map(
      (em) =>
        `<button type="button" data-pick-emoji="${escapeHtml(em)}">${em}</button>`
    )
    .join('')
}

function spawnFloatingReaction(
  els: HangoutElements,
  state: HangoutState,
  emoji: string
): void {
  if (
    !state.prefs.bursts ||
    !els.burstLayer ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }

  const el = document.createElement('span')
  el.className = 'burst-emoji'
  el.textContent = emoji
  el.style.left = `${12 + Math.random() * 72}px`
  els.burstLayer.appendChild(el)
  setTimeout(() => el.remove(), 2150)

  state.burstStreak += 1

  if (state.burstStreakTimer !== null) {
    clearTimeout(state.burstStreakTimer)
  }

  state.burstStreakTimer = setTimeout(() => {
    state.burstStreak = 0
    state.burstStreakTimer = null
  }, 1600)

  if (state.burstStreak === 5) {
    fireConfetti(state.prefs)
  }
}

function renderAll(
  els: HangoutElements,
  state: HangoutState,
  scrollChat: boolean
): void {
  renderRooms(els, state)
  renderTheater(els, state)
  renderAbout(els, state)
  renderQueue(els, state)
  renderPolls(els, state)
  renderNotes(els, state)
  renderPeople(els, state)
  renderChat(els, state, scrollChat)
}

function startSlowCooldown(
  els: HangoutElements,
  state: HangoutState,
  secs: number
): void {
  if (state.slowTimer !== null) {
    clearInterval(state.slowTimer)
    state.slowTimer = null
  }

  state.slowRemaining = secs

  if (secs <= 0) {
    if (els.chatSendBtn) {
      els.chatSendBtn.disabled = false
    }

    if (els.slowCooldownLabel) {
      els.slowCooldownLabel.textContent =
        'Enter to send · respectful chat'
    }

    return
  }

  if (els.chatSendBtn) {
    els.chatSendBtn.disabled = true
  }

  if (els.slowCooldownLabel) {
    els.slowCooldownLabel.textContent = `Slow mode: wait ${state.slowRemaining}s`
  }

  state.slowRemaining -= 1
  state.slowTimer = setInterval(() => {
    if (!els.root.isConnected) {
      clearRuntimeTimers(state)
      return
    }

    if (state.slowRemaining <= 0) {
      if (state.slowTimer !== null) {
        clearInterval(state.slowTimer)
        state.slowTimer = null
      }

      if (els.chatSendBtn) {
        els.chatSendBtn.disabled = false
      }

      if (els.slowCooldownLabel) {
        els.slowCooldownLabel.textContent =
          'Enter to send · respectful chat'
      }

      return
    }

    if (els.slowCooldownLabel) {
      els.slowCooldownLabel.textContent = `Slow mode: wait ${state.slowRemaining}s`
    }

    state.slowRemaining -= 1
  }, 1000)
}

function openRoom(
  els: HangoutElements,
  state: HangoutState,
  id: string
): void {
  if (!state.rooms.some((r) => r.id === id)) {
    return
  }

  state.activeRoomId = id
  state.replyToId = null
  startSlowCooldown(els, state, 0)

  if (els.replyPreview) {
    els.replyPreview.hidden = true
  }

  stopEmbed(els, state)
  closeDrawers(els)
  renderAll(els, state, true)
}

function updateYtPreview(els: HangoutElements): void {
  if (!els.ytUrlInput || !els.ytParsePreview) {
    return
  }

  const id = parseYouTubeId(els.ytUrlInput.value)

  if (id) {
    els.ytParsePreview.className = 'yt-parse-preview is-ok'
    els.ytParsePreview.textContent = `Valid YouTube ID detected: ${id}`
  } else {
    els.ytParsePreview.className = 'yt-parse-preview is-bad'
    els.ytParsePreview.textContent =
      'Could not detect an 11-character YouTube video ID yet.'
  }
}

function openYtModal(els: HangoutElements, state: HangoutState): void {
  if (!els.ytLinkModal) {
    return
  }

  const r = getActiveRoom(state)
  closePopovers(els)

  if (els.ytUrlInput) {
    els.ytUrlInput.value = `https://www.youtube.com/watch?v=${r.ytId}`
  }

  if (els.ytNoteInput) {
    els.ytNoteInput.value = r.pinned
  }

  if (els.ytNocookieChk) {
    els.ytNocookieChk.checked = r.nocookie
  }

  updateYtPreview(els)
  els.ytLinkModal.hidden = false
  els.ytUrlInput?.focus()
}

function openCreateRoomModal(els: HangoutElements): void {
  if (!els.createRoomModal) {
    return
  }

  closePopovers(els)

  if (els.crName) {
    els.crName.value = ''
  }

  if (els.crYtUrl) {
    els.crYtUrl.value = 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
  }

  if (els.crDesc) {
    els.crDesc.value = ''
  }

  els.createRoomModal.hidden = false
  els.crName?.focus()
}

function renderYtPresets(els: HangoutElements): void {
  if (!els.ytPresetsEl) {
    return
  }

  els.ytPresetsEl.innerHTML = YT_PRESETS.map(
    (p) =>
      `<button type="button" data-yt-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`
  ).join('')
}

function switchStageTab(
  els: HangoutElements,
  state: HangoutState,
  tab: StageTab
): void {
  state.stageTab = tab

  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-stage-tab]'
  )) {
    if (btn.dataset.stageTab === tab) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
  }

  if (els.stagePanelAbout) {
    els.stagePanelAbout.hidden = tab !== 'about'
  }

  if (els.stagePanelQueue) {
    els.stagePanelQueue.hidden = tab !== 'queue'
  }

  if (els.stagePanelPolls) {
    els.stagePanelPolls.hidden = tab !== 'polls'
  }

  if (els.stagePanelNotes) {
    els.stagePanelNotes.hidden = tab !== 'notes'
  }
}

function switchChatTab(
  els: HangoutElements,
  state: HangoutState,
  tab: ChatTab
): void {
  state.chatTab = tab

  for (const btn of els.root.querySelectorAll<HTMLElement>(
    '[data-chat-tab]'
  )) {
    if (btn.dataset.chatTab === tab) {
      btn.dataset.active = 'true'
    } else {
      delete btn.dataset.active
    }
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

function getCommands(
  els: HangoutElements,
  state: HangoutState
): PaletteCommand[] {
  return [
    ...state.rooms.map((r) => ({
      label: r.name,
      meta: r.vibe,
      run: () => openRoom(els, state, r.id)
    })),
    {
      label: 'Layout: Side chat',
      meta: '1',
      run: () => switchLayout(els, state, 'side')
    },
    {
      label: 'Layout: Chat below',
      meta: '2',
      run: () => switchLayout(els, state, 'below')
    },
    {
      label: 'Layout: Cinema only',
      meta: '3',
      run: () => switchLayout(els, state, 'cinema')
    },
    {
      label: state.lightsDim ? 'Lights on' : 'Dim theater lights',
      meta: 'L',
      run: () => toggleLights(els, state)
    },
    {
      label: state.admin
        ? 'Hide admin controls'
        : 'Enable admin controls',
      meta: 'Admin',
      run: () => toggleAdmin(els, state)
    },
    {
      label: 'Set YouTube link',
      meta: 'YT',
      run: () => openYtModal(els, state)
    },
    {
      label: 'Create hangout room',
      meta: 'N',
      run: () => openCreateRoomModal(els)
    },
    {
      label: 'Play / Pause audio',
      meta: 'Space',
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

function renderPalette(els: HangoutElements, state: HangoutState): void {
  if (!els.palInput || !els.palList) {
    return
  }

  const q = els.palInput.value.trim().toLowerCase()
  const filtered = getCommands(els, state).filter(
    (c) =>
      !q ||
      c.label.toLowerCase().includes(q) ||
      c.meta.toLowerCase().includes(q)
  )
  state.palIdx = Math.min(state.palIdx, Math.max(0, filtered.length - 1))
  els.palList.innerHTML = ''

  for (const [i, cmd] of filtered.entries()) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'pal-item'

    if (i === state.palIdx) {
      btn.dataset.selected = 'true'
    }

    btn.innerHTML = `<span>${escapeHtml(cmd.label)}</span><span>${escapeHtml(cmd.meta)}</span>`
    btn.addEventListener('click', () => {
      if (els.palette) {
        els.palette.hidden = true
      }

      cmd.run()
    })
    els.palList.appendChild(btn)
  }
}

function openPalette(els: HangoutElements, state: HangoutState): void {
  if (!els.palette) {
    return
  }

  closePopovers(els)
  els.palette.hidden = false

  if (els.palInput) {
    els.palInput.value = ''
  }

  state.palIdx = 0
  renderPalette(els, state)
  els.palInput?.focus()
}

function handleRootClick(
  els: HangoutElements,
  state: HangoutState,
  event: MouseEvent
): void {
  const target =
    event.target instanceof Element ? event.target : null

  if (!target) {
    return
  }

  const rmBtn = target.closest<HTMLElement>('[data-open-room]')

  if (rmBtn?.dataset.openRoom) {
    openRoom(els, state, rmBtn.dataset.openRoom)
    return
  }

  const rxBtn = target.closest<HTMLElement>('[data-send-reaction]')

  if (rxBtn?.dataset.sendReaction) {
    spawnFloatingReaction(els, state, rxBtn.dataset.sendReaction)
    return
  }

  if (target.closest('[data-dismiss-pin]')) {
    const r = getActiveRoom(state)
    state.pinDismissed.add(r.id)

    if (els.pinnedMsgBar) {
      els.pinnedMsgBar.hidden = true
    }

    return
  }

  const reactMsg = target.closest<HTMLElement>('[data-react-msg]')

  if (reactMsg?.dataset.reactMsg) {
    const [mId, emoji] = reactMsg.dataset.reactMsg.split('|')
    const msg = getActiveRoom(state).messages.find((x) => x.id === mId)

    if (msg && emoji) {
      msg.reactions = msg.reactions ?? {}
      msg.reactions[emoji] = (msg.reactions[emoji] ?? 0) + 1
      spawnFloatingReaction(els, state, emoji)
      persistState(state)
      renderChat(els, state, false)
    }

    return
  }

  const revSp = target.closest<HTMLElement>('[data-reveal-spoiler]')

  if (revSp?.dataset.revealSpoiler) {
    state.revealedSpoilers.add(revSp.dataset.revealSpoiler)
    revSp.classList.add('is-revealed')
    return
  }

  const repBtn = target.closest<HTMLElement>('[data-reply-msg]')

  if (repBtn?.dataset.replyMsg) {
    const msg = getActiveRoom(state).messages.find(
      (x) => x.id === repBtn.dataset.replyMsg
    )

    if (msg) {
      state.replyToId = msg.id

      if (els.replyPreview) {
        els.replyPreview.hidden = false
      }

      if (els.replyPreviewText) {
        els.replyPreviewText.textContent = `Replying to ${getMember(msg.authorId).name}: ${msg.text.slice(0, 56)}`
      }

      els.chatInput?.focus()
    }

    return
  }

  const pinBtn = target.closest<HTMLElement>('[data-pin-msg]')

  if (pinBtn?.dataset.pinMsg && state.admin) {
    const r = getActiveRoom(state)
    const msg = r.messages.find((x) => x.id === pinBtn.dataset.pinMsg)

    if (msg) {
      r.pinned = msg.text
      state.pinDismissed.delete(r.id)
      persistState(state)
      renderAbout(els, state)
      renderChat(els, state, false)
      emitToast('Pinned message')
    }

    return
  }

  const delMsg = target.closest<HTMLElement>('[data-del-msg]')

  if (delMsg?.dataset.delMsg && state.admin) {
    const r = getActiveRoom(state)
    r.messages = r.messages.filter(
      (x) => x.id !== delMsg.dataset.delMsg
    )
    persistState(state)
    renderChat(els, state, false)
    emitToast('Message removed')
    return
  }

  const votePoll = target.closest<HTMLElement>('[data-vote-poll]')

  if (votePoll?.dataset.votePoll) {
    const [plId, idxStr] = votePoll.dataset.votePoll.split('|')

    if (plId && idxStr !== undefined) {
      state.pollVotes[`${getActiveRoom(state).id}:${plId}`] =
        Number(idxStr)
      renderPolls(els, state)
      emitToast('Vote recorded')
    }

    return
  }

  const voteQ = target.closest<HTMLElement>('[data-vote-queue]')

  if (voteQ?.dataset.voteQueue) {
    const key = `${getActiveRoom(state).id}:${voteQ.dataset.voteQueue}`

    if (state.queueVotes.has(key)) {
      state.queueVotes.delete(key)
    } else {
      state.queueVotes.add(key)
    }

    renderQueue(els, state)
    return
  }

  const playQ = target.closest<HTMLElement>('[data-play-queue]')

  if (playQ?.dataset.playQueue && state.admin) {
    const r = getActiveRoom(state)
    const q = r.queue.find((x) => x.id === playQ.dataset.playQueue)

    if (q) {
      r.ytId = q.ytId
      r.intermission = false
      r.queue = r.queue.filter((x) => x.id !== q.id)
      persistState(state)
      renderTheater(els, state)
      renderQueue(els, state)
      loadYouTubeEmbed(els, state, r)
      emitToast(`Now playing: ${q.title}`)
    }

    return
  }

  const delQ = target.closest<HTMLElement>('[data-del-queue]')

  if (delQ?.dataset.delQueue && state.admin) {
    const r = getActiveRoom(state)
    r.queue = r.queue.filter((x) => x.id !== delQ.dataset.delQueue)
    persistState(state)
    renderQueue(els, state)
    return
  }

  const delNote = target.closest<HTMLElement>('[data-del-note]')

  if (delNote?.dataset.delNote !== undefined) {
    getActiveRoom(state).notes.splice(
      Number(delNote.dataset.delNote),
      1
    )
    persistState(state)
    renderNotes(els, state)
    return
  }

  const memberBtn = target.closest<HTMLElement>('[data-open-member]')

  if (memberBtn?.dataset.openMember) {
    event.stopPropagation()
    openMemberCard(els, memberBtn.dataset.openMember, memberBtn)
    return
  }

  const copyHandle = target.closest<HTMLElement>('[data-copy-handle]')

  if (copyHandle?.dataset.copyHandle) {
    const handle = copyHandle.dataset.copyHandle
    void navigator.clipboard?.writeText(handle).catch(() => undefined)
    emitToast(`Copied ${handle}`)
    return
  }

  const ytPreset = target.closest<HTMLElement>('[data-yt-preset]')

  if (ytPreset?.dataset.ytPreset && els.ytUrlInput) {
    els.ytUrlInput.value = `https://www.youtube.com/watch?v=${ytPreset.dataset.ytPreset}`
    updateYtPreview(els)
    return
  }

  const catBtn = target.closest<HTMLElement>('[data-emoji-cat]')

  if (catBtn?.dataset.emojiCat) {
    state.emojiCat = catBtn.dataset.emojiCat as EmojiCategory
    renderEmojiPicker(els, state)
    return
  }

  const emBtn = target.closest<HTMLElement>('[data-pick-emoji]')

  if (emBtn?.dataset.pickEmoji && els.chatInput) {
    els.chatInput.value += emBtn.dataset.pickEmoji
    els.chatInput.focus()
  }
}

function handleKeydown(
  els: HangoutElements,
  state: HangoutState,
  event: KeyboardEvent
): void {
  const target =
    event.target instanceof HTMLElement ? event.target : null
  const tag = target?.tagName ?? ''
  const typing =
    tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()

    if (els.palette?.hidden) {
      openPalette(els, state)
    } else if (els.palette) {
      els.palette.hidden = true
    }

    return
  }

  if (event.key === 'Escape') {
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

    if (
      (els.emojiPopover && !els.emojiPopover.hidden) ||
      (els.memberCardPop && !els.memberCardPop.hidden) ||
      (els.prefsPopover && !els.prefsPopover.hidden)
    ) {
      closePopovers(els)
      return
    }

    if (
      els.roomsPane?.dataset.drawer === 'true' ||
      els.chatPane?.dataset.drawer === 'true'
    ) {
      closeDrawers(els)
      return
    }

    if (state.lightsDim) {
      toggleLights(els, state, false)
      return
    }

    if (els.root.dataset.zen === 'true') {
      toggleZen(els, state, false)
    }

    return
  }

  if (
    typing ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    (els.palette && !els.palette.hidden) ||
    (els.ytLinkModal && !els.ytLinkModal.hidden) ||
    (els.createRoomModal && !els.createRoomModal.hidden) ||
    (els.pollModal && !els.pollModal.hidden)
  ) {
    return
  }

  const key = event.key.toLowerCase()

  if (key === '1') {
    switchLayout(els, state, 'side')
  } else if (key === '2') {
    switchLayout(els, state, 'below')
  } else if (key === '3') {
    switchLayout(els, state, 'cinema')
  } else if (key === 'l') {
    toggleLights(els, state)
  } else if (key === 'f') {
    event.preventDefault()
    toggleZen(els, state)
  } else if (key === 'n') {
    event.preventDefault()
    openCreateRoomModal(els)
  }
}

function initHangouts(): void {
  const root = document.getElementById('hangouts')

  if (!root || root.dataset.wired === 'true') {
    return
  }

  root.dataset.wired = 'true'

  const els = queryElements(root)
  const state = loadInitialState()
  const controller = new AbortController()
  const { signal } = controller
  let resizeObserver: ResizeObserver | null = null

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      moveLayoutGlider(els)
    })

    if (els.layoutTabsEl) {
      resizeObserver.observe(els.layoutTabsEl)
    }

    const mainStage = root.querySelector<HTMLElement>('#hg-main-stage')

    if (mainStage) {
      resizeObserver.observe(mainStage)
    }
  }

  syncPrefsUI(els, state)

  root.addEventListener(
    'click',
    (event) => handleRootClick(els, state, event),
    { signal }
  )

  for (const chip of root.querySelectorAll<HTMLElement>(
    '[data-vibe-filter]'
  )) {
    chip.addEventListener(
      'click',
      () => {
        state.vibeFilter =
          (chip.dataset.vibeFilter as VibeFilter) || 'all'

        for (const other of root.querySelectorAll<HTMLElement>(
          '[data-vibe-filter]'
        )) {
          if (other.dataset.vibeFilter === state.vibeFilter) {
            other.dataset.active = 'true'
          } else {
            delete other.dataset.active
          }
        }

        renderRooms(els, state)
      },
      { signal }
    )
  }

  els.roomSearchInput?.addEventListener(
    'input',
    () => {
      state.roomQuery = els.roomSearchInput?.value ?? ''
      renderRooms(els, state)
    },
    { signal }
  )

  els.adminModeBtn?.addEventListener(
    'click',
    () => toggleAdmin(els, state),
    { signal }
  )

  for (const btn of root.querySelectorAll<HTMLElement>(
    '[data-set-layout]'
  )) {
    btn.addEventListener(
      'click',
      () =>
        switchLayout(
          els,
          state,
          (btn.dataset.setLayout as LayoutMode) || 'side'
        ),
      { signal }
    )
  }

  for (const btn of root.querySelectorAll<HTMLElement>(
    '[data-stage-tab]'
  )) {
    btn.addEventListener(
      'click',
      () =>
        switchStageTab(
          els,
          state,
          (btn.dataset.stageTab as StageTab) || 'about'
        ),
      { signal }
    )
  }

  for (const btn of root.querySelectorAll<HTMLElement>(
    '[data-chat-tab]'
  )) {
    btn.addEventListener(
      'click',
      () =>
        switchChatTab(
          els,
          state,
          (btn.dataset.chatTab as ChatTab) || 'chat'
        ),
      { signal }
    )
  }

  root
    .querySelector('[data-action="open-rooms"]')
    ?.addEventListener(
      'click',
      () => {
        if (els.roomsPane) {
          els.roomsPane.dataset.drawer = 'true'
        }

        if (els.drawerScrim) {
          els.drawerScrim.hidden = false
        }
      },
      { signal }
    )

  root
    .querySelector('#hg-close-rooms-btn')
    ?.addEventListener('click', () => closeDrawers(els), { signal })

  root
    .querySelector('[data-action="open-chat"]')
    ?.addEventListener(
      'click',
      () => {
        if (els.chatPane) {
          els.chatPane.dataset.drawer = 'true'
        }

        if (els.drawerScrim) {
          els.drawerScrim.hidden = false
        }
      },
      { signal }
    )

  root
    .querySelector('#hg-close-chat-btn')
    ?.addEventListener('click', () => closeDrawers(els), { signal })

  els.drawerScrim?.addEventListener('click', () => closeDrawers(els), {
    signal
  })

  els.lightsBtn?.addEventListener(
    'click',
    () => toggleLights(els, state),
    { signal }
  )

  els.zenBtn?.addEventListener('click', () => toggleZen(els, state), {
    signal
  })

  root
    .querySelector('#hg-tune-in-btn')
    ?.addEventListener(
      'click',
      () => loadYouTubeEmbed(els, state, getActiveRoom(state)),
      { signal }
    )

  els.reloadEmbedBtn?.addEventListener(
    'click',
    () => stopEmbed(els, state),
    { signal }
  )

  els.stageHostBtn?.addEventListener(
    'click',
    (event) => {
      event.stopPropagation()

      if (els.stageHostBtn) {
        openMemberCard(els, getActiveRoom(state).hostId, els.stageHostBtn)
      }
    },
    { signal }
  )

  root
    .querySelector('#hg-stage-viewers-btn')
    ?.addEventListener(
      'click',
      () => {
        switchChatTab(els, state, 'people')

        if (
          window.innerWidth <= 1120 &&
          els.chatPane &&
          els.drawerScrim
        ) {
          els.chatPane.dataset.drawer = 'true'
          els.drawerScrim.hidden = false
        }
      },
      { signal }
    )

  els.toggleBurstsBtn?.addEventListener(
    'click',
    () => {
      state.prefs.bursts = !state.prefs.bursts
      syncPrefsUI(els, state)
      persistState(state)
      emitToast(
        state.prefs.bursts
          ? 'Floating reactions on'
          : 'Floating reactions hidden'
      )
    },
    { signal }
  )

  els.saveRoomBtn?.addEventListener(
    'click',
    () => {
      const id = getActiveRoom(state).id

      if (state.savedRooms.has(id)) {
        state.savedRooms.delete(id)
        emitToast('Room unbookmarked')
      } else {
        state.savedRooms.add(id)
        emitToast('Room bookmarked')
      }

      persistState(state)
      renderTheater(els, state)
    },
    { signal }
  )

  root
    .querySelector('#hg-copy-invite-btn')
    ?.addEventListener(
      'click',
      () => {
        const url = `${location.origin}${location.pathname}#${getActiveRoom(state).id}`
        void navigator.clipboard?.writeText(url).catch(() => undefined)
        emitToast('Watch-party link copied')
      },
      { signal }
    )

  root
    .querySelector('#hg-open-yt-modal-btn')
    ?.addEventListener('click', () => openYtModal(els, state), {
      signal
    })

  root
    .querySelector('[data-action="open-yt-modal"]')
    ?.addEventListener('click', () => openYtModal(els, state), {
      signal
    })

  for (const btn of root.querySelectorAll(
    '[data-action="close-yt-modal"]'
  )) {
    btn.addEventListener(
      'click',
      () => {
        if (els.ytLinkModal) {
          els.ytLinkModal.hidden = true
        }
      },
      { signal }
    )
  }

  els.ytLinkModal?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.ytLinkModal) {
        els.ytLinkModal.hidden = true
      }
    },
    { signal }
  )

  els.ytUrlInput?.addEventListener(
    'input',
    () => updateYtPreview(els),
    { signal }
  )

  els.ytLinkForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const id = parseYouTubeId(els.ytUrlInput?.value ?? '')

      if (!id) {
        updateYtPreview(els)
        emitToast('Enter a valid YouTube link')
        return
      }

      const r = getActiveRoom(state)
      r.ytId = id
      r.nocookie = Boolean(els.ytNocookieChk?.checked)
      r.pinned = els.ytNoteInput?.value.trim() || r.pinned
      r.intermission = false
      r.messages.push({
        id: `sys-${Date.now()}`,
        system: true,
        text: `Host updated stream → ${id}`
      })
      persistState(state)

      if (els.ytLinkModal) {
        els.ytLinkModal.hidden = true
      }

      renderTheater(els, state)
      renderAbout(els, state)
      renderChat(els, state, true)

      if (state.tunedIn) {
        loadYouTubeEmbed(els, state, r)
      }

      fireConfetti(state.prefs)
      emitToast('Theater YouTube link updated')
    },
    { signal }
  )

  els.adminIntermissionBtn?.addEventListener(
    'click',
    () => {
      const r = getActiveRoom(state)
      r.intermission = !r.intermission
      persistState(state)
      renderRooms(els, state)
      renderTheater(els, state)
      emitToast(
        r.intermission ? 'Intermission slate shown' : 'Stream resumed'
      )
    },
    { signal }
  )

  root
    .querySelector('#hg-end-intermission-btn')
    ?.addEventListener(
      'click',
      () => {
        getActiveRoom(state).intermission = false
        persistState(state)
        renderRooms(els, state)
        renderTheater(els, state)
      },
      { signal }
    )

  els.adminEmojiOnlyBtn?.addEventListener(
    'click',
    () => {
      const r = getActiveRoom(state)
      r.emojiOnly = !r.emojiOnly
      persistState(state)
      renderChat(els, state, false)
      emitToast(
        r.emojiOnly ? 'Emoji-only mode ON' : 'Full text chat enabled'
      )
    },
    { signal }
  )

  els.adminSlowSelect?.addEventListener(
    'change',
    () => {
      const r = getActiveRoom(state)
      r.slowMode = Number(els.adminSlowSelect?.value) || 0

      if (r.slowMode === 0) {
        startSlowCooldown(els, state, 0)
      }

      persistState(state)
      renderChat(els, state, false)
      emitToast(
        r.slowMode ? `Slow mode: ${r.slowMode}s` : 'Slow mode off'
      )
    },
    { signal }
  )

  root
    .querySelector('#hg-admin-clear-chat-btn')
    ?.addEventListener(
      'click',
      () => {
        const r = getActiveRoom(state)
        r.messages = [
          {
            id: `sys-${Date.now()}`,
            system: true,
            text: 'Chat cleared by host'
          }
        ]
        persistState(state)
        renderChat(els, state, true)
        emitToast('Chat cleared')
      },
      { signal }
    )

  root
    .querySelector('#hg-admin-poll-btn')
    ?.addEventListener(
      'click',
      () => {
        closePopovers(els)

        if (els.pollQ) {
          els.pollQ.value = ''
        }

        if (els.pollOpts) {
          els.pollOpts.value = ''
        }

        if (els.pollModal) {
          els.pollModal.hidden = false
        }

        els.pollQ?.focus()
      },
      { signal }
    )

  for (const btn of root.querySelectorAll(
    '[data-action="close-poll-modal"]'
  )) {
    btn.addEventListener(
      'click',
      () => {
        if (els.pollModal) {
          els.pollModal.hidden = true
        }
      },
      { signal }
    )
  }

  els.pollModal?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.pollModal) {
        els.pollModal.hidden = true
      }
    },
    { signal }
  )

  els.pollForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const q = (els.pollQ?.value ?? '').trim()
      const opts = (els.pollOpts?.value ?? '')
        .split(NEWLINE_RE)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4)

      if (!q || opts.length < 2) {
        emitToast('Add a question and at least 2 options')
        return
      }

      getActiveRoom(state).polls.unshift({
        id: `pl-${Date.now()}`,
        question: q,
        options: opts.map((label) => ({ label, votes: 0 }))
      })
      persistState(state)

      if (els.pollModal) {
        els.pollModal.hidden = true
      }

      renderPolls(els, state)
      fireConfetti(state.prefs)
      emitToast('Poll posted live')
    },
    { signal }
  )

  for (const btn of root.querySelectorAll(
    '[data-action="create-room"]'
  )) {
    btn.addEventListener('click', () => openCreateRoomModal(els), {
      signal
    })
  }

  for (const btn of root.querySelectorAll(
    '[data-action="close-create-room"]'
  )) {
    btn.addEventListener(
      'click',
      () => {
        if (els.createRoomModal) {
          els.createRoomModal.hidden = true
        }
      },
      { signal }
    )
  }

  els.createRoomModal?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.createRoomModal) {
        els.createRoomModal.hidden = true
      }
    },
    { signal }
  )

  els.createRoomForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const name = (els.crName?.value ?? '').trim()
      const ytId = parseYouTubeId(els.crYtUrl?.value ?? '')

      if (!name || !ytId) {
        emitToast('Provide a name and valid YouTube URL')
        return
      }

      const vibe = (els.crVibe?.value as RoomVibe) || 'Live'
      const newRoom: HangoutRoom = {
        id: `rm-${Date.now()}`,
        name,
        vibe,
        status: 'live',
        hostId: 'nina',
        ytId,
        nocookie: true,
        thumb:
          'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=900&q=80',
        desc:
          (els.crDesc?.value ?? '').trim() ||
          'New watch party hosted locally inside Tempo Hangouts.',
        pinned: 'Welcome in! Grab a drink and drop a reaction.',
        intermission: false,
        intermissionNote: 'Taking a short break.',
        slowMode: Number(els.crSlow?.value) || 0,
        emojiOnly: false,
        viewers: ['nina'],
        quietCount: 0,
        tags: [vibe.toLowerCase(), 'watch-party'],
        queue: [],
        polls: [],
        messages: [
          {
            id: `sys-${Date.now()}`,
            system: true,
            text: 'Watch party opened'
          }
        ],
        notes: []
      }
      state.rooms.unshift(newRoom)
      persistState(state)

      if (els.createRoomModal) {
        els.createRoomModal.hidden = true
      }

      openRoom(els, state, newRoom.id)
      fireConfetti(state.prefs)
      emitToast(`Opened "${name}"`)
    },
    { signal }
  )

  els.queueAddForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const ytId = parseYouTubeId(els.queueUrlInput?.value ?? '')

      if (!ytId) {
        emitToast('Paste a valid YouTube link')
        return
      }

      getActiveRoom(state).queue.push({
        id: `q-${Date.now()}`,
        title:
          (els.queueTitleInput?.value ?? '').trim() ||
          `YouTube video (${ytId})`,
        ytId,
        by: 'Nina Alvarez',
        votes: 1
      })

      if (els.queueUrlInput) {
        els.queueUrlInput.value = ''
      }

      if (els.queueTitleInput) {
        els.queueTitleInput.value = ''
      }

      persistState(state)
      renderQueue(els, state)
      emitToast('Added to Up Next queue')
    },
    { signal }
  )

  els.stageNoteForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const txt = (els.stageNoteInput?.value ?? '').trim()

      if (!txt) {
        return
      }

      getActiveRoom(state).notes.unshift({
        id: `n-${Date.now()}`,
        text: txt,
        at: nowClock()
      })

      if (els.stageNoteInput) {
        els.stageNoteInput.value = ''
      }

      persistState(state)
      renderNotes(els, state)
      emitToast('Note saved locally')
    },
    { signal }
  )

  els.spoilerToggleBtn?.addEventListener(
    'click',
    () => {
      state.spoilerMode = !state.spoilerMode
      els.spoilerToggleBtn?.setAttribute(
        'aria-pressed',
        String(state.spoilerMode)
      )

      if (els.spoilerActiveHint) {
        els.spoilerActiveHint.hidden = !state.spoilerMode
      }
    },
    { signal }
  )

  root
    .querySelector('#hg-cancel-reply-btn')
    ?.addEventListener(
      'click',
      () => {
        state.replyToId = null

        if (els.replyPreview) {
          els.replyPreview.hidden = true
        }
      },
      { signal }
    )

  els.chatForm?.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()

      if (state.slowRemaining > 0) {
        return
      }

      let txt = (els.chatInput?.value ?? '').trim()

      if (!txt) {
        return
      }

      const r = getActiveRoom(state)
      let isSpoiler = state.spoilerMode

      if (txt.toLowerCase().startsWith('/spoiler ')) {
        isSpoiler = true
        txt = txt.slice(9).trim()

        if (!txt) {
          return
        }
      }

      if (r.emojiOnly && !isEmojiOnlyText(txt)) {
        emitToast('Emoji-only mode is active in this room')
        return
      }

      r.messages.push({
        id: `m-${Date.now()}`,
        authorId: 'nina',
        time: nowClock(),
        text: txt,
        spoiler: isSpoiler,
        replyTo: state.replyToId,
        reactions: {}
      })

      if (els.chatInput) {
        els.chatInput.value = ''
      }

      state.replyToId = null
      state.spoilerMode = false

      if (els.replyPreview) {
        els.replyPreview.hidden = true
      }

      els.spoilerToggleBtn?.setAttribute('aria-pressed', 'false')

      if (els.spoilerActiveHint) {
        els.spoilerActiveHint.hidden = true
      }

      persistState(state)
      renderChat(els, state, true)

      if (isEmojiOnlyText(txt)) {
        const segmenter = new Intl.Segmenter(undefined, {
          granularity: 'grapheme'
        })
        const firstGlyph = segmenter.segment(txt)[Symbol.iterator]().next()
          .value?.segment

        if (firstGlyph) {
          spawnFloatingReaction(els, state, firstGlyph)
        }
      }

      if (r.slowMode > 0) {
        startSlowCooldown(els, state, r.slowMode)
      }
    },
    { signal }
  )

  els.emojiPickerBtn?.addEventListener(
    'click',
    (event) => {
      event.stopPropagation()
      const open = Boolean(els.emojiPopover?.hidden)
      closePopovers(els)

      if (els.emojiPopover) {
        els.emojiPopover.hidden = !open
      }

      els.emojiPickerBtn?.setAttribute('aria-expanded', String(open))

      if (open) {
        renderEmojiPicker(els, state)
      }
    },
    { signal }
  )

  els.emojiPopover?.addEventListener(
    'click',
    (event) => event.stopPropagation(),
    { signal }
  )

  els.prefsTrigger?.addEventListener(
    'click',
    (event) => {
      event.stopPropagation()
      const open = Boolean(els.prefsPopover?.hidden)
      closePopovers(els)

      if (els.prefsPopover) {
        els.prefsPopover.hidden = !open
      }

      els.prefsTrigger?.setAttribute('aria-expanded', String(open))
    },
    { signal }
  )

  els.prefsPopover?.addEventListener(
    'click',
    (event) => event.stopPropagation(),
    { signal }
  )

  els.memberCardPop?.addEventListener(
    'click',
    (event) => event.stopPropagation(),
    { signal }
  )

  els.prefShowCard?.addEventListener(
    'change',
    () => {
      state.prefs.showCard = Boolean(els.prefShowCard?.checked)
      syncPrefsUI(els, state)
      persistState(state)
      renderPeople(els, state)
      renderTheater(els, state)
    },
    { signal }
  )

  els.roomVisToggle?.addEventListener(
    'change',
    () => {
      state.prefs.showCard = Boolean(els.roomVisToggle?.checked)
      syncPrefsUI(els, state)
      persistState(state)
      renderPeople(els, state)
      renderTheater(els, state)
    },
    { signal }
  )

  els.prefBursts?.addEventListener(
    'change',
    () => {
      state.prefs.bursts = Boolean(els.prefBursts?.checked)
      syncPrefsUI(els, state)
      persistState(state)
    },
    { signal }
  )

  els.prefCompactChat?.addEventListener(
    'change',
    () => {
      state.prefs.compact = Boolean(els.prefCompactChat?.checked)
      syncPrefsUI(els, state)
      persistState(state)
    },
    { signal }
  )

  els.prefSpoilers?.addEventListener(
    'change',
    () => {
      state.prefs.autoSpoiler = Boolean(els.prefSpoilers?.checked)
      syncPrefsUI(els, state)
      persistState(state)
      renderChat(els, state, false)
    },
    { signal }
  )

  els.palette?.addEventListener(
    'click',
    (event) => {
      if (event.target === els.palette) {
        els.palette.hidden = true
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
    (event) => {
      const items = [
        ...(els.palList?.querySelectorAll<HTMLButtonElement>(
          '.pal-item'
        ) ?? [])
      ]

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        state.palIdx = (state.palIdx + 1) % Math.max(1, items.length)
        renderPalette(els, state)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        state.palIdx =
          (state.palIdx - 1 + Math.max(1, items.length)) %
          Math.max(1, items.length)
        renderPalette(els, state)
      } else if (event.key === 'Enter' && items[state.palIdx]) {
        event.preventDefault()
        items[state.palIdx]?.click()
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

      closePopovers(els)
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
      } else if (els.palette) {
        els.palette.hidden = true
      }
    },
    { signal }
  )

  document.addEventListener(
    'keydown',
    (event) => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      handleKeydown(els, state, event)
    },
    { signal }
  )

  window.addEventListener(
    'resize',
    () => {
      if (cleanupIfDetached(root, state, controller, resizeObserver)) {
        return
      }

      moveLayoutGlider(els)

      if (
        window.innerWidth > 1120 &&
        els.chatPane?.dataset.drawer === 'true'
      ) {
        closeDrawers(els)
      }

      if (
        window.innerWidth > 860 &&
        els.roomsPane?.dataset.drawer === 'true'
      ) {
        closeDrawers(els)
      }
    },
    { passive: true, signal }
  )

  window.navigation?.addEventListener(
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

  renderYtPresets(els)
  renderAll(els, state, true)
  moveLayoutGlider(els)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => moveLayoutGlider(els))
  )
}

let navBound = false

function bootHangouts(): void {
  if (!navBound) {
    navBound = true
    window.navigation?.addEventListener('navigatesuccess', initHangouts)
    window.addEventListener('popstate', initHangouts)
  }

  initHangouts()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootHangouts)
} else {
  bootHangouts()
}
