export type PresenceState = 'Active' | 'Deep focus' | 'In a huddle' | 'Away'
export type NavFilter = 'all' | 'unread' | 'mentions' | 'saved'
export type ContextTab = 'thread' | 'decisions' | 'files' | 'people'
export type MessageKind = 'default' | 'decision'
export type DecisionStatus = 'Agreed' | 'Open'

export interface ChatMember {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  presence: PresenceState
  illustrated?: boolean
}

export interface ChatMedia {
  url: string
  alt: string
  caption: string
}

export interface ChatFile {
  ext: string
  name: string
  meta: string
  summary: string
}

export interface ChatCodeBlock {
  filename: string
  lang: string
  code: string
}

export interface ChatPollOption {
  label: string
  votes: number
}

export interface ChatPoll {
  id: string
  question: string
  options: ChatPollOption[]
}

export interface ChatReply {
  id: string
  authorId: string
  time: string
  text: string
  photo?: ChatMedia
}

export interface ChatMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: MessageKind
  decisionStatus?: DecisionStatus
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

export interface ChatConversation {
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

export interface SlashCommand {
  cmd: string
  label: string
  desc: string
}

export interface ChatInitialPayload {
  currentUserId: string
  members: Record<string, ChatMember>
  conversations: ChatConversation[]
  quickEmojis: string[]
  emojiCats: Record<string, string[]>
  samplePhotos: ChatMedia[]
  slashCommands: SlashCommand[]
  presenceOptions: PresenceState[]
}
