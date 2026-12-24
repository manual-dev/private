export type VibeFilter = 'all' | 'Live' | 'Music' | 'Cinema' | 'Nature' | 'Saved'
export type RoomVibe = 'Live' | 'Music' | 'Cinema' | 'Nature'
export type LayoutMode = 'side' | 'below' | 'cinema'
export type StageTab = 'overview' | 'queue' | 'polls' | 'moments'
export type ChatTab = 'chat' | 'people' | 'queue'
export type EmojiCategory = 'React' | 'Cozy' | 'Symbols'
export type PresenceMood = 'Listening' | 'Deep work' | 'Tea break' | 'Watching'

export interface HangoutMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  mood: PresenceMood
  illus?: boolean
}

export interface QueueItem {
  id: string
  title: string
  ytId: string
  by: string
  duration: string
  thumb: string
  votes: number
}

export interface PollOption {
  label: string
  votes: number
}

export interface RoomPoll {
  id: string
  question: string
  options: PollOption[]
}

export interface RoomMoment {
  id: string
  atSec: number
  label: string
  authorId: string
  note?: string
  shared?: boolean
}

export interface ChatMessage {
  id: string
  authorId?: string
  time?: string
  text: string
  spoiler?: boolean
  replyTo?: string | null
  reactions?: Record<string, number>
  system?: boolean
}

export interface HangoutRoom {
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
  queue: QueueItem[]
  polls: RoomPoll[]
  messages: ChatMessage[]
  moments: RoomMoment[]
}

export interface HangoutPrefs {
  showCard: boolean
  bursts: boolean
  compact: boolean
  autoSpoiler: boolean
  myMood: PresenceMood
}

export interface HangoutPreset {
  label: string
  id: string
  duration: string
  thumb: string
}

export interface HangoutsInitialPayload {
  currentUserId: string
  members: Record<string, HangoutMember>
  presets: HangoutPreset[]
  quickReactions: string[]
  emojiCats: Record<EmojiCategory, string[]>
  moods: PresenceMood[]
  rooms: HangoutRoom[]
}

export const CURRENT_USER_ID = 'nina'

export const PRESENCE_MOODS: PresenceMood[] = [
  'Listening',
  'Deep work',
  'Tea break',
  'Watching'
]

export const QUICK_REACTIONS = ['👏', '❤️', '😂', '✨', '🔥', '🍿', '☕', '🎧']

export const VIBE_FILTERS: Array<{ id: VibeFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Music', label: 'Music' },
  { id: 'Cinema', label: 'Cinema' },
  { id: 'Nature', label: 'Nature' },
  { id: 'Saved', label: 'Saved' }
]

export const MEMBERS: Record<string, HangoutMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    mood: 'Deep work',
    bio: 'Late-night lo-fi host, dark UI nerd, and afternoon oolong enthusiast.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    mood: 'Watching',
    bio: 'Space feeds, rendering pipelines, and clean browser tooling.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    mood: 'Listening',
    bio: 'Hosting rainy Tokyo walks and indie animation evenings.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Steward',
    mood: 'Tea break',
    bio: 'Slow TV, architecture docs, and quiet background rooms.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Themes',
    mood: 'Listening',
    bio: 'Synthwave streams, palette math, and cinema soundtracks.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    mood: 'Listening',
    bio: 'Curating shared screenings and calm late-night rooms.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const YT_PRESETS: HangoutPreset[] = [
  {
    label: 'Lofi Girl — Study Radio',
    id: 'jfKfPfyJRdk',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Synthwave Radio',
    id: 'MVPTGNGiI-4',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Sleep Beats — Ambient',
    id: 'DWcJFNfaw9c',
    duration: 'Live',
    thumb:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'NASA ISS 4K Reel',
    id: 'ouv1Un1F36A',
    duration: '42:18',
    thumb:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Shibuya → Shinjuku 4K',
    id: 'bBjLvtI_25I',
    duration: '58:04',
    thumb:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=640&q=75'
  },
  {
    label: 'Cosmos Laundromat',
    id: 'fZDPckGn8Jk',
    duration: '12:10',
    thumb:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=640&q=75'
  }
]

export const EMOJI_CATS: Record<EmojiCategory, string[]> = {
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
    '💯',
    '🫶',
    '👀',
    '😎',
    '🎉',
    '🫡',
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
    '📻'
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
    '⏳',
    '🏁',
    '💬',
    '👋',
    '👍',
    '🙏',
    '🤝'
  ]
}

export const INITIAL_ROOMS: HangoutRoom[] = [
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
    nowPlaying: 'Tape 04 · Warm Rhodes & Rain Loops',
    durationSec: 3600,
    elapsedSec: 1540,
    startedLabel: 'Started 25m ago',
    desc: "Calm study desk companion running 24/7 instrumental beats. Drop in quietly, mark a favorite moment along the timeline, or keep chat light while everyone works.",
    pinned:
      'Welcome in! Keep spoilers blurred and vote in the poll before we flip vibes at the top of the hour.',
    intermission: false,
    intermissionNote: 'Stretch break — next set starts in 5 minutes.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['maya', 'claire', 'daniel', 'tomas'],
    quietCount: 14,
    topics: ['study', 'instrumental', 'calm'],
    queue: [
      {
        id: 'q1',
        title: 'Synthwave Radio — Analog Night Drive',
        ytId: 'MVPTGNGiI-4',
        by: 'Tomas Lind',
        duration: 'Live',
        thumb:
          'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=480&q=70',
        votes: 7
      },
      {
        id: 'q2',
        title: 'Sleep Beats — Deep Ambient Rain',
        ytId: 'DWcJFNfaw9c',
        by: 'Claire Moreau',
        duration: 'Live',
        thumb:
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=480&q=70',
        votes: 5
      },
      {
        id: 'q3',
        title: 'Shibuya → Shinjuku 4K Night Walk',
        ytId: 'bBjLvtI_25I',
        by: 'Hana Sato',
        duration: '58:04',
        thumb:
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=480&q=70',
        votes: 4
      }
    ],
    polls: [
      {
        id: 'pl-1',
        question: 'Switch vibes at the top of the hour?',
        options: [
          { label: 'Stay on Lo-Fi Study', votes: 11 },
          { label: 'Swap to Synthwave Radio', votes: 7 },
          { label: 'Shinjuku 4K Night Walk', votes: 4 }
        ]
      }
    ],
    moments: [
      {
        id: 'mo-1',
        atSec: 492,
        label: 'Rain layer fades in under upright piano',
        authorId: 'maya',
        shared: true
      },
      {
        id: 'mo-2',
        atSec: 1185,
        label: 'Soft tape flip & muted brass chords',
        authorId: 'claire',
        shared: true
      },
      {
        id: 'mo-3',
        atSec: 1510,
        label: 'Quiet focus sprint — CSS polish pass',
        authorId: 'nina',
        shared: false
      }
    ],
    messages: [
      {
        id: 'm1',
        authorId: 'maya',
        time: '07:42',
        text: 'Doors are open — glad to have a quiet crew here tonight.',
        reactions: { '☕': 4, '❤️': 3 }
      },
      {
        id: 'm2',
        authorId: 'maya',
        time: '07:43',
        text: 'Check 08:12 when the rain layer kicks in, best transition on this tape.',
        reactions: { '✨': 2 }
      },
      {
        id: 'm3',
        authorId: 'daniel',
        time: '07:44',
        text: 'Working through storage schema cleanup while this loops in the background.',
        reactions: { '👏': 2 }
      },
      {
        id: 'm4',
        authorId: 'claire',
        time: '07:48',
        text: 'Love how gentle the ambient glow feels behind the screen in Espresso.',
        replyTo: 'm1',
        reactions: { '✨': 3 }
      },
      {
        id: 'm5',
        authorId: 'tomas',
        time: '07:53',
        text: 'Ending plot twist note from last night’s short: the sheep literally signs away the whole island.',
        spoiler: true,
        reactions: { '😂': 2 }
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
    nowPlaying: 'Orbital Pass · Pacific Night Horizon',
    durationSec: 2538,
    elapsedSec: 940,
    startedLabel: 'Started 15m ago',
    desc: 'Official NASA 4K Ultra-HD reel from the International Space Station with calm telemetry-free viewing. Dim the lights for night-side aurora passes.',
    pinned: 'Turn Lights Dim (L) on for the best night-side Earth contrast.',
    intermission: false,
    intermissionNote: 'Waiting for next orbital pass signal lock.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['daniel', 'maya', 'hana'],
    quietCount: 22,
    topics: ['space', '4k', 'orbital'],
    queue: [
      {
        id: 'q1',
        title: 'ISS Live 24/7 Earth & Comms',
        ytId: 't8B3ACpcNfc',
        by: 'Daniel Okafor',
        duration: 'Live',
        thumb:
          'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=480&q=70',
        votes: 6
      }
    ],
    polls: [],
    moments: [
      {
        id: 'mo-iss-1',
        atSec: 320,
        label: 'Thin blue atmosphere rim over dusk',
        authorId: 'daniel',
        shared: true
      },
      {
        id: 'mo-iss-2',
        atSec: 890,
        label: 'City light lattice approaching Japan',
        authorId: 'hana',
        shared: true
      }
    ],
    messages: [
      {
        id: 'm1',
        authorId: 'daniel',
        time: '07:31',
        text: 'Orbital sunrise looks unreal around 05:20.',
        reactions: { '🪐': 5, '✨': 4 }
      },
      {
        id: 'm2',
        authorId: 'hana',
        time: '07:39',
        text: 'Watching this on Lights Dim feels like sitting in an observatory.',
        reactions: { '🥹': 3 }
      }
    ]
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
    nowPlaying: 'Shibuya Crossing → Omoide Yokocho',
    durationSec: 3484,
    elapsedSec: 1210,
    startedLabel: 'Started 20m ago',
    desc: 'Unedited 4K HDR evening walk with natural street audio — no narration, no music overlay. Built for winding down after a long build.',
    pinned: 'Next route queued: Shimbashi past Green Tokyo Tower.',
    intermission: false,
    intermissionNote: 'Switching routes to Tokyo Tower walk.',
    slowMode: 10,
    emojiOnly: false,
    viewers: ['hana', 'tomas', 'claire'],
    quietCount: 9,
    topics: ['tokyo', 'slow-tv', 'street'],
    queue: [
      {
        id: 'q1',
        title: 'Tokyo Night Walk & Tokyo Tower',
        ytId: 'Lomi9pORVqk',
        by: 'Hana Sato',
        duration: '46:12',
        thumb:
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=480&q=70',
        votes: 9
      }
    ],
    polls: [],
    moments: [
      {
        id: 'mo-tk-1',
        atSec: 640,
        label: 'Rain reflections down side alley',
        authorId: 'hana',
        shared: true
      }
    ],
    messages: [
      {
        id: 'm1',
        authorId: 'hana',
        time: '07:18',
        text: 'The natural street ambiance in Omoide Yokocho is pure calm.',
        reactions: { '🌃': 3 }
      }
    ]
  },
  {
    id: 'rm-cinema',
    name: 'Short Film Club: Cosmos Laundromat',
    vibe: 'Cinema',
    status: 'replay',
    hostId: 'nina',
    ytId: 'fZDPckGn8Jk',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    nowPlaying: 'CC-BY Short Screening · First Cycle',
    durationSec: 730,
    elapsedSec: 285,
    startedLabel: 'Screening #14',
    desc: 'Creative Commons animated short by the Blender Institute, followed by a relaxed spoiler-veiled discussion about lighting, pacing, and sound design.',
    pinned: 'Use the spoiler toggle when talking about the final act!',
    intermission: false,
    intermissionNote: 'Discussion intermission — share your favorite frame.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['nina', 'maya', 'claire', 'tomas'],
    quietCount: 6,
    topics: ['cinema', 'cc-by', 'animation'],
    queue: [],
    polls: [
      {
        id: 'pl-c1',
        question: 'Next Sunday screening?',
        options: [
          { label: 'Spring (2019)', votes: 8 },
          { label: 'Tears of Steel', votes: 5 },
          { label: 'Sintel (Restored)', votes: 6 }
        ]
      }
    ],
    moments: [
      {
        id: 'mo-c1',
        atSec: 138,
        label: 'First wide shot of the island',
        authorId: 'nina',
        shared: true
      },
      {
        id: 'mo-c2',
        atSec: 412,
        label: 'Color palette shift in the laundry hall',
        authorId: 'maya',
        shared: true
      }
    ],
    messages: [
      {
        id: 'm1',
        authorId: 'nina',
        time: '06:55',
        text: 'Welcome to Sunday short club. Twelve minutes long, pure craft.',
        reactions: { '🍿': 6, '🎬': 4 }
      }
    ]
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
    nowPlaying: 'Side B · Analog Arpeggios',
    durationSec: 3600,
    elapsedSec: 2110,
    startedLabel: 'Started 35m ago',
    desc: 'Analog synths and steady late-night basslines. Pairs nicely with dim theater lighting and Vapor or Noir themes.',
    pinned: 'Try Lights Dim (L) if you are coding late.',
    intermission: false,
    intermissionNote: 'Flipping the cassette tape.',
    slowMode: 0,
    emojiOnly: false,
    viewers: ['tomas', 'daniel'],
    quietCount: 11,
    topics: ['synthwave', 'analog', 'night'],
    queue: [],
    polls: [],
    moments: [],
    messages: [
      {
        id: 'm1',
        authorId: 'tomas',
        time: '07:10',
        text: 'Bassline sitting right in the pocket tonight.',
        reactions: { '🎧': 4, '🔥': 2 }
      }
    ]
  },
  {
    id: 'rm-sleep',
    name: 'Quiet Sleep & Rain Radio',
    vibe: 'Nature',
    status: 'live',
    hostId: 'claire',
    ytId: 'DWcJFNfaw9c',
    nocookie: true,
    thumb:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    nowPlaying: 'Ambient Rain · Low-Text Sanctuary',
    durationSec: 3600,
    elapsedSec: 680,
    startedLabel: 'Started 11m ago',
    desc: 'Soft ambient rain stream with emoji-only chat enabled so the room stays quiet, unhurried, and easy on the eyes.',
    pinned: 'Peaceful emoji reactions only in this room.',
    intermission: false,
    intermissionNote: 'Resting gently.',
    slowMode: 0,
    emojiOnly: true,
    viewers: ['claire', 'maya'],
    quietCount: 19,
    topics: ['rain', 'emoji-only', 'ambient'],
    queue: [],
    polls: [],
    moments: [],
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
    ]
  }
]

export function formatTimestamp(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function parseTimestampToSec(token: string): number | null {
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

export function serializeInitialData(): string {
  const payload: HangoutsInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    members: MEMBERS,
    presets: YT_PRESETS,
    quickReactions: QUICK_REACTIONS,
    emojiCats: EMOJI_CATS,
    moods: PRESENCE_MOODS,
    rooms: INITIAL_ROOMS
  }
  return JSON.stringify(payload)
}
