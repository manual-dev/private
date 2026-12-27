export type BlogCategory = 'Engineering' | 'Design' | 'Product'
export type BlogFilter = 'all' | BlogCategory | 'Saved'
export type BlogSort = 'latest' | 'popular' | 'discussed'
export type BlogLayout = 'list' | 'grid'

export interface BlogAuthor {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated?: boolean
}

export interface BlogSeries {
  id: string
  title: string
  description: string
  postIds: string[]
}

export type BlogBlock =
  | { id: string; type: 'p'; text: string }
  | { id: string; type: 'h2'; text: string }
  | { id: string; type: 'quote'; text: string; cite?: string }
  | {
      id: string
      type: 'code'
      text: string
      filename?: string
      lang?: string
    }
  | { id: string; type: 'callout'; title: string; text: string }
  | { id: string; type: 'ul'; items: string[] }

export interface BlogComment {
  id: string
  authorId: string
  time: string
  text: string
  likes: number
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  authorId: string
  date: string
  publishedAt: number
  readMin: number
  seriesId?: string
  seriesPart?: number
  featured?: boolean
  image: string
  imageCaption?: string
  alt: string
  tags: string[]
  saved: boolean
  likes: number
  blocks: BlogBlock[]
  comments: BlogComment[]
  userCreated?: boolean
}

export interface BlogInitialPayload {
  currentUserId: string
  authors: Record<string, BlogAuthor>
  series: BlogSeries[]
  posts: BlogPost[]
}

