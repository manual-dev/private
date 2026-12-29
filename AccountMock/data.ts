export type AccountSection =
  | 'profile'
  | 'privacy'
  | 'appearance'
  | 'notifications'
  | 'security'
  | 'data'

export type ReadingFont = 'sans' | 'serif'
export type UiDensity = 'comfortable' | 'compact'
export type DigestCadence = 'off' | 'friday' | 'sunday'

export interface AccountProfile {
  name: string
  handle: string
  role: string
  note: string
  city: string
  tz: string
  email: string
  joined: string
  avatar: string
  illustrated: boolean
}

export interface AccountPrivacy {
  showInDirectory: boolean
  showCity: boolean
  showOnEvents: boolean
  anonQa: boolean
  autoVeilSpoilers: boolean
  readReceipts: boolean
}

export interface AccountAppearance {
  readingFont: ReadingFont
  density: UiDensity
}

export interface AccountNotifications {
  mentions: boolean
  eventReminders: boolean
  hangoutsLive: boolean
  wikiReviews: boolean
  digest: DigestCadence
  quietStart: string
  quietEnd: string
}

export interface AccountSession {
  id: string
  device: string
  browser: string
  location: string
  lastActive: string
  current: boolean
}

export interface AccountData {
  profile: AccountProfile
  privacy: AccountPrivacy
  appearance: AccountAppearance
  notifications: AccountNotifications
  twoFactorEnabled: boolean
  sessions: AccountSession[]
  recoveryCodes: string[]
}

export interface StorageGroup {
  id: string
  label: string
  keys: string[]
}

export interface AccountInitialPayload {
  account: AccountData
}

export const ACCOUNT_STORAGE_KEY = 'account_state_v1'
export const MAX_NOTE_LENGTH = 120

export const ACCOUNT_SECTIONS: Array<{
  id: AccountSection
  label: string
  description: string
  icon: string
}> = [
  {
    id: 'profile',
    label: 'Profile & card',
    description:
      'Edit how your opt-out compact member card appears across spaces.',
    icon: 'pencil-simple'
  },
  {
    id: 'privacy',
    label: 'Privacy',
    description:
      'Control directory visibility, event guest lists, and quiet defaults.',
    icon: 'eye-slash'
  },
  {
    id: 'appearance',
    label: 'Appearance',
    description:
      'Reading typography, spacing density, and workspace theme shortcut.',
    icon: 'palette'
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Low-noise alerts, digest cadence, and quiet hours.',
    icon: 'bell'
  },
  {
    id: 'security',
    label: 'Security & sessions',
    description:
      'Email, password, two-factor recovery codes, and signed-in devices.',
    icon: 'sliders-horizontal'
  },
  {
    id: 'data',
    label: 'Data & storage',
    description:
      'Inspect local workspace storage, export a copy, or reset data.',
    icon: 'download-simple'
  }
]

export const TIMEZONES = [
  'Asia/Tbilisi',
  'UTC',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Lisbon',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo'
]

export const AVATAR_PRESETS: Array<{
  id: string
  label: string
  src: string
  illustrated: boolean
}> = [
  {
    id: 'nina',
    label: 'Nina',
    src: 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    illustrated: false
  },
  {
    id: 'maya',
    label: 'Studio portrait',
    src: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    illustrated: false
  },
  {
    id: 'daniel',
    label: 'Warm portrait',
    src: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    illustrated: false
  },
  {
    id: 'claire',
    label: 'Daylight portrait',
    src: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    illustrated: false
  },
  {
    id: 'hana',
    label: 'Line illustration',
    src: 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illustrated: true
  },
  {
    id: 'tomas',
    label: 'Ink illustration',
    src: 'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  }
]

export const WORKSPACE_STORAGE_GROUPS: StorageGroup[] = [
  {
    id: 'account',
    label: 'Account settings',
    keys: [ACCOUNT_STORAGE_KEY]
  },
  { id: 'forum', label: 'Forum', keys: ['forum_state_v2'] },
  { id: 'chat', label: 'Chat', keys: ['chat_state_v2'] },
  { id: 'social', label: 'Social', keys: ['social_state_v2'] },
  { id: 'blog', label: 'Blog', keys: ['blog_state_v1'] },
  {
    id: 'events',
    label: 'Events',
    keys: [
      'tempo_events_custom_v1',
      'tempo_events_prefs_v1',
      'tempo_events_rsvps_v1',
      'tempo_events_saved_v1'
    ]
  },
  { id: 'hangouts', label: 'Hangouts', keys: ['hangouts_state_v2'] },
  { id: 'wiki', label: 'Wiki', keys: ['wiki_vault_v2'] },
  {
    id: 'marketplace',
    label: 'Marketplace',
    keys: ['marketplace_state_v1']
  },
  {
    id: 'home',
    label: 'Home & player',
    keys: [
      'tempo_home_saved_v1',
      'tempo_home_done_v1',
      'tempo_home_rsvp_v1',
      'tempo_player_v1'
    ]
  },
  {
    id: 'shell',
    label: 'Shell preferences',
    keys: ['tempo_shell_preset_v1', 'tempo_shell_glow_v1']
  }
]

export const DEFAULT_ACCOUNT: AccountData = {
  profile: {
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    note: 'Curating shared screenings, field recordings, and calm handbook guides.',
    city: 'Tbilisi',
    tz: 'Asia/Tbilisi',
    email: 'nina@tempo.local',
    joined: 'Jan 2024',
    avatar: AVATAR_PRESETS[0].src,
    illustrated: false
  },
  privacy: {
    showInDirectory: true,
    showCity: false,
    showOnEvents: true,
    anonQa: false,
    autoVeilSpoilers: true,
    readReceipts: false
  },
  appearance: {
    readingFont: 'sans',
    density: 'comfortable'
  },
  notifications: {
    mentions: true,
    eventReminders: true,
    hangoutsLive: false,
    wikiReviews: true,
    digest: 'sunday',
    quietStart: '22:00',
    quietEnd: '08:00'
  },
  twoFactorEnabled: true,
  sessions: [
    {
      id: 'sess-current',
      device: 'MacBook Pro 14"',
      browser: 'Chromium · macOS',
      location: 'Tbilisi, GE',
      lastActive: 'Active now',
      current: true
    },
    {
      id: 'sess-phone',
      device: 'Pixel 8',
      browser: 'Mobile Safari-compat · Android',
      location: 'Tbilisi, GE',
      lastActive: '2h ago',
      current: false
    },
    {
      id: 'sess-studio',
      device: 'ThinkPad X1',
      browser: 'Firefox · Linux',
      location: 'Berlin, DE',
      lastActive: '4d ago',
      current: false
    }
  ],
  recoveryCodes: [
    '7K4M-9P2X',
    '3R8N-5V1Q',
    '6D2H-8T4W',
    '9B5C-2J7L',
    '4F6G-1Z3K',
    '8M2P-6Y9R'
  ]
}

const HANDLE_CLEAN_RE = /[^a-z0-9_]/g
const HANDLE_VALID_RE = /^@[a-z0-9_]{3,24}$/
const EMAIL_VALID_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isSectionId(
  value: string | null | undefined
): value is AccountSection {
  return ACCOUNT_SECTIONS.some((section) => section.id === value)
}

export function normalizeHandle(raw: string): string {
  const stripped = raw
    .trim()
    .toLowerCase()
    .replaceAll('@', '')
    .replaceAll(HANDLE_CLEAN_RE, '')
  return `@${stripped}`
}

export function isValidHandle(value: string): boolean {
  return HANDLE_VALID_RE.test(value)
}

export function isValidEmail(value: string): boolean {
  return EMAIL_VALID_RE.test(value.trim())
}

export function isSafeUrl(raw: string): boolean {
  const lower = raw.trim().toLowerCase()
  return lower.startsWith('https://') || lower.startsWith('http://')
}

export function validatePasswordChange(
  currentPw: string,
  nextPw: string,
  confirmPw: string
): string | null {
  if (!currentPw.trim()) {
    return 'Enter your current password.'
  }
  if (nextPw.length < 8) {
    return 'New password must be at least 8 characters.'
  }
  if (nextPw !== confirmPw) {
    return 'New passwords do not match.'
  }
  return null
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }
  if (bytes < 1024) {
    return `${Math.round(bytes)} B`
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function serializeInitialData(): string {
  const payload: AccountInitialPayload = { account: DEFAULT_ACCOUNT }
  return JSON.stringify(payload).replaceAll('</', '<\\/')
}
