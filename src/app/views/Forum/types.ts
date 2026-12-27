export type ForumChannelId =
  | 'all'
  | 'design'
  | 'systems'
  | 'rfcs'
  | 'questions'
  | 'releases'

export type ForumThreadKind =
  | 'discussion'
  | 'question'
  | 'rfc'
  | 'release'

export interface ForumMember {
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

export interface ForumCodeBlock {
  filename: string
  language: string
  code: string
}

export interface ForumFigure {
  src: string
  alt: string
  caption: string
}

export interface ForumPollOption {
  id: string
  label: string
  votes: number
}

export interface ForumPoll {
  question: string
  statusLabel: string
  closesIn: string
  options: ForumPollOption[]
}

export interface ForumReaction {
  emoji: string
  count: number
  active?: boolean
}

export interface ForumReply {
  id: string
  authorId: string
  time: string
  createdAt: number
  votes: number
  upvoted?: boolean
  isSolution?: boolean
  paragraphs: string[]
  code?: ForumCodeBlock
  reactions?: ForumReaction[]
  children?: ForumReply[]
  isOwn?: boolean
}

export interface ForumThread {
  id: string
  num: string
  channel: Exclude<ForumChannelId, 'all'>
  kind: ForumThreadKind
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
  figure?: ForumFigure
  code?: ForumCodeBlock
  poll?: ForumPoll
  reactions: ForumReaction[]
  replies: ForumReply[]
}

export interface ForumChannelMeta {
  id: ForumChannelId
  label: string
}
