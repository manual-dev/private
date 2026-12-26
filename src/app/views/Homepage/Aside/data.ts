export interface CatchupItem {
  id: string
  app: string
  text: string
  time: string
  href: string
}

export interface MemberMini {
  id: string
  name: string
  handle: string
  role: string
  note: string
  avatar: string
  illus?: boolean
}

export const MEMBERS: MemberMini[] = [
  {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    note: 'Hosting the evening lo-fi theater and writing on quiet typography.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    note: 'Working on local-first storage specs and browser compositor speed.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    note: 'Tracking European rail coverage, accessibility, and privacy norms.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    note: 'Calibrating daylight themes and optical serif proportions.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    note: 'Indie zines, CSS grid geometry, and split-screen racers.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illus: true
  }
]

export const CATCHUP_ITEMS: CatchupItem[] = [
  {
    id: 'c-1',
    app: 'Forum',
    text: 'Daniel replied to your thread on opt-out member cards.',
    time: '14m',
    href: '/forum'
  },
  {
    id: 'c-2',
    app: 'Hangouts',
    text: 'Maya opened Late-Night Lo-Fi Study Theater.',
    time: '32m',
    href: '/hangouts'
  },
  {
    id: 'c-3',
    app: 'Events',
    text: 'Reminder: Winter Tape Loops starts tomorrow evening.',
    time: '2h',
    href: '/events'
  },
  {
    id: 'c-4',
    app: 'Wiki',
    text: 'Moderation & Conflict Care passed 90 days since last verify.',
    time: '5h',
    href: '/wiki'
  }
]
