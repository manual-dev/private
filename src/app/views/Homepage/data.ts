export interface PulseItem {
  id: string
  app: string
  appHref: string
  group: 'talk' | 'read' | 'gather' | 'editions'
  title: string
  excerpt: string
  author: string
  authorId: string
  avatar: string
  illus?: boolean
  time: string
  href: string
  meta: string
  image?: string
  audioTrack?: number
  progress?: number
  statusTag?: { label: string; tone: 'done' | 'warn' | 'live' }
}

export interface CatchupItem {
  id: string
  app: string
  text: string
  time: string
  href: string
}

export interface SpaceTile {
  label: string
  href: string
  note: string
  tone?: 'live' | 'accent'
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

export const PULSE_ITEMS: PulseItem[] = [
  {
    id: 'p-news-1',
    app: 'News',
    appHref: '/news',
    group: 'editions',
    title:
      'Sea walls are losing the math across Europe’s winter coastlines',
    excerpt:
      'Engineers from Rotterdam to Hull say compounding tides are forcing cities to pair concrete barriers with managed retreat.',
    author: 'Nina Alvarez',
    authorId: 'claire',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    time: '18m ago',
    href: '/news',
    meta: '7 min · Front Page',
    image:
      'https://images.unsplash.com/photo-1677940765548-f8f0459169be?auto=format&fit=crop&w=900&q=80',
    audioTrack: 0,
    statusTag: { label: 'Developing', tone: 'live' }
  },
  {
    id: 'p-forum-1',
    app: 'Forum',
    appHref: '/forum',
    group: 'talk',
    title:
      'Should member directory cards hide city and timezone by default?',
    excerpt:
      'Consensus is leaning toward opt-in city visibility so new arrivals never have to hunt through privacy settings on day one.',
    author: 'Claire Moreau',
    authorId: 'claire',
    avatar: MEMBERS[2].avatar,
    time: '42m ago',
    href: '/forum',
    meta: '19 replies · Q&A'
  },
  {
    id: 'p-blog-1',
    app: 'Blog',
    appHref: '/blog',
    group: 'read',
    title:
      'Designing dark reading surfaces that stay quiet for hours',
    excerpt:
      'Lowering surface contrast, retiring static noise overlays, and choosing warm highlights cuts late-night eye fatigue dramatically.',
    author: 'Maya Lin',
    authorId: 'maya',
    avatar: MEMBERS[0].avatar,
    time: '2h ago',
    href: '/blog',
    meta: '6 min read · Blog',
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'p-social-1',
    app: 'Social',
    appHref: '/social',
    group: 'talk',
    title: 'Short note from Tomas Lind',
    excerpt:
      'Finished pulling all 59 themes into one isolated picker with zero duplicated CSS. Switching between Broadsheet and Vapor in one click feels unreal.',
    author: 'Tomas Lind',
    authorId: 'tomas',
    avatar: MEMBERS[4].avatar,
    illus: true,
    time: '3h ago',
    href: '/social',
    meta: 'Stream · 4 replies'
  },
  {
    id: 'p-wiki-1',
    app: 'Wiki',
    appHref: '/wiki',
    group: 'read',
    title:
      'Moderation & Conflict Care needs quarterly re-verification',
    excerpt:
      'Last reviewed in August 2026. Stewards flagged anonymous Q&A handling steps for quick review before the January townhall.',
    author: 'Claire Moreau',
    authorId: 'claire',
    avatar: MEMBERS[2].avatar,
    time: '5h ago',
    href: '/wiki',
    meta: 'Handbook · v1',
    statusTag: { label: 'Needs review', tone: 'warn' }
  },
  {
    id: 'p-store-1',
    app: 'Marketplace',
    appHref: '/marketplace',
    group: 'editions',
    title:
      'Ashes of Neon hit an all-time low with DRM-free offline installer',
    excerpt:
      '35% off through the end of the week. Verified 45fps on handhelds with zero third-party launcher.',
    author: 'Kurogane Interactive',
    authorId: 'daniel',
    avatar: MEMBERS[1].avatar,
    time: '7h ago',
    href: '/marketplace',
    meta: 'Score 94 · -35%',
    image:
      'https://images.unsplash.com/photo-1672872476232-da16b45c9001?auto=format&fit=crop&w=900&q=80',
    statusTag: { label: 'DRM-Free', tone: 'done' }
  },
  {
    id: 'p-event-1',
    app: 'Events',
    appHref: '/events',
    group: 'gather',
    title: 'Ambient Listening Session: Winter Tape Loops',
    excerpt:
      'Cameras off, low-bitrate friendly audio room tomorrow evening with felted piano, rain recordings, and quiet text chat.',
    author: 'Daniel Okafor',
    authorId: 'daniel',
    avatar: MEMBERS[1].avatar,
    time: 'Tomorrow',
    href: '/events',
    meta: 'Virtual · Free',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    audioTrack: 1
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
