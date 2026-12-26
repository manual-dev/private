export interface SpaceTile {
  label: string
  href: string
  note: string
  tone?: 'live' | 'accent'
}

export const SPACES: SpaceTile[] = [
  { label: 'Forum', href: '/forum', note: '19 active threads' },
  {
    label: 'Chat',
    href: '/chat',
    note: '3 rooms active',
    tone: 'accent'
  },
  { label: 'Social', href: '/social', note: 'Chronological' },
  { label: 'Blog', href: '/blog', note: '7 posts' },
  { label: 'Events', href: '/events', note: 'Dec 25 next up' },
  {
    label: 'Hangouts',
    href: '/hangouts',
    note: 'Live now',
    tone: 'live'
  },
  { label: 'Wiki', href: '/wiki', note: '10 docs · 1 stale' },
  { label: 'News', href: '/news', note: 'Morning edition' },
  {
    label: 'Marketplace',
    href: '/marketplace',
    note: 'Fair deals & trades'
  }
]
