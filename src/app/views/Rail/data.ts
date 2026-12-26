export type AppId =
  | 'home'
  | 'forum'
  | 'chat'
  | 'social'
  | 'blog'
  | 'events'
  | 'hangouts'
  | 'wiki'
  | 'news'
  | 'store'

export type NavGroup = 'talk' | 'gather' | 'editions'

export interface NavItem {
  id: Exclude<AppId, 'home'>
  label: string
  href: string
  group: NavGroup
  shortcut: string
}

export interface RailUser {
  name: string
  avatar: string
}

export const TOP_NAV: NavItem[] = [
  {
    id: 'forum',
    label: 'Forum',
    href: '/forum',
    group: 'talk',
    shortcut: '1'
  },
  {
    id: 'chat',
    label: 'Chat',
    href: '/chat',
    group: 'talk',
    shortcut: '2'
  },
  {
    id: 'social',
    label: 'Social',
    href: '/social',
    group: 'talk',
    shortcut: '3'
  },
  {
    id: 'blog',
    label: 'Blog',
    href: '/blog',
    group: 'gather',
    shortcut: '4'
  },
  {
    id: 'events',
    label: 'Events',
    href: '/events',
    group: 'gather',
    shortcut: '5'
  },
  {
    id: 'hangouts',
    label: 'Hangouts',
    href: '/hangouts',
    group: 'gather',
    shortcut: '6'
  },
  {
    id: 'wiki',
    label: 'Wiki',
    href: '/wiki',
    group: 'gather',
    shortcut: '7'
  },
  {
    id: 'news',
    label: 'News',
    href: '/news',
    group: 'editions',
    shortcut: '8'
  },
  {
    id: 'store',
    label: 'Marketplace',
    href: '/marketplace',
    group: 'editions',
    shortcut: '9'
  }
]

export const GROUPS: NavGroup[] = ['talk', 'gather', 'editions']

export const DEFAULT_USER: RailUser = {
  name: 'Nina Alvarez',
  avatar:
    'http://localhost:3333/uploads/b1b27aabf40ac4b7f9d154ac78f8357621040122c5e31adccd1f8834bc4f1b04.webp/128.webp'
}

export const APP_ICONS: Record<NavItem['id'], string> = {
  forum: 'chat-text',
  chat: 'chats',
  social: 'broadcast',
  blog: 'article',
  events: 'calendar-dots',
  hangouts: 'video-conference',
  wiki: 'graph',
  news: 'newspaper',
  store: 'storefront'
}

const trailingSlashes = /\/+$/

export function resolveActiveApp(pathname: string): AppId {
  const clean = pathname.replace(trailingSlashes, '') || '/'

  if (clean === '/') {
    return 'home'
  }

  const hit = TOP_NAV.find(
    (item) => clean === item.href || clean.startsWith(`${item.href}/`)
  )

  return hit ? hit.id : 'home'
}
