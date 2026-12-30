import type { ActionContext } from '../../../../framework/jsx.ts'

import { publish } from '#context'

export interface MockPost {
  id: string
  author: string
  handle: string
  body: string
  likes: number
  liked: boolean
  reposts: number
  reposted: boolean
  bookmarked: boolean
}

const posts: MockPost[] = [
  {
    id: 'p1',
    author: 'Maya Lin',
    handle: '@maya',
    body: 'Native HTML formaction lets one <form> drive multiple server actions without wrapping every button in its own <Form>.',
    likes: 12,
    liked: false,
    reposts: 3,
    reposted: false,
    bookmarked: false
  },
  {
    id: 'p2',
    author: 'Devon Cole',
    handle: '@devon',
    body: 'With JS on, Navigation API intercepts the submit and morphs the page in place. With JS off, it still POSTs and 303 redirects.',
    likes: 7,
    liked: true,
    reposts: 1,
    reposted: false,
    bookmarked: true
  }
]

export function getPosts(): readonly MockPost[] {
  return posts
}

function findPost(id: unknown): MockPost | undefined {
  return typeof id === 'string'
    ? posts.find((post) => post.id === id)
    : undefined
}

export function toggleLike({ data }: ActionContext): void {
  const post = findPost(data.id)

  if (!post) {
    return
  }

  post.liked = !post.liked
  post.likes += post.liked ? 1 : -1
  publish('formaction-demo')
}

export function toggleRepost({ data }: ActionContext): void {
  const post = findPost(data.id)

  if (!post) {
    return
  }

  post.reposted = !post.reposted
  post.reposts += post.reposted ? 1 : -1
  publish('formaction-demo')
}

export function toggleBookmark({ data }: ActionContext): void {
  const post = findPost(data.id)

  if (!post) {
    return
  }

  post.bookmarked = !post.bookmarked
  publish('formaction-demo')
}
