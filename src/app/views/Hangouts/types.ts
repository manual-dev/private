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

