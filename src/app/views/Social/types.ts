export interface SocialMember {
  id: string
  name: string
  handle: string
  role?: string
  avatar: string
  banner: string
  online?: boolean
  illustrated?: boolean
  following: boolean
  bio: string
  location: string
  joined: string
  followers: number
  followingCount: number
  website?: string
}

export interface SocialPhoto {
  src: string
  alt: string
  caption: string
  meta?: string
}

export interface SocialPollOption {
  id: string
  label: string
  votes: number
}

export interface SocialPoll {
  question: string
  closesIn: string
  options: SocialPollOption[]
}

export interface SocialQuote {
  postId?: string
  authorId: string
  time: string
  text: string
}

export interface SocialLinkCard {
  href: string
  domain: string
  title: string
  excerpt: string
  meta: string
  image: string
}

export interface SocialCodeCard {
  filename: string
  language: string
  code: string
}

export interface SocialSwatch {
  id: string
  name: string
  bg: string
  surface: string
  accent: string
  ink: string
}

export interface SocialReply {
  id: string
  authorId: string
  time: string
  text: string
}

export interface SocialThreadNote {
  id: string
  time: string
  text: string
}

export interface SocialPost {
  id: string
  authorId: string
  time: string
  text: string
  likes: number
  reposts: number
  repostedBy?: string
  pinned?: boolean
  defaultLiked?: boolean
  defaultReposted?: boolean
  defaultSaved?: boolean
  photos?: SocialPhoto[]
  poll?: SocialPoll
  quote?: SocialQuote
  link?: SocialLinkCard
  code?: SocialCodeCard
  swatches?: SocialSwatch[]
  threadNotes?: SocialThreadNote[]
  replies: SocialReply[]
}

export interface TrendingTopic {
  tag: string
  category: string
  posts: number
  trend: number
}
