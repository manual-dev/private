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

export const CURRENT_USER_ID = 'nina'

export const REACTION_CHOICES = ['☕', '✨', '👍', '💡', '🎯', '🔥']

export const CHANNELS: ForumChannelMeta[] = [
  { id: 'all', label: 'All' },
  { id: 'design', label: 'Design' },
  { id: 'systems', label: 'Systems' },
  { id: 'rfcs', label: 'RFCs' },
  { id: 'questions', label: 'Questions' },
  { id: 'releases', label: 'Releases' }
]

export const MEMBERS: Record<string, ForumMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
    online: true,
    bio: 'Type systems, quiet interfaces, and afternoon drafting room light.',
    location: 'San Francisco',
    joined: 'Mar 2024',
    threadsCount: 18,
    repliesCount: 94,
    solutionsCount: 11
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=75',
    online: true,
    bio: 'CSS architecture, rendering engines, and fast defaults that age well.',
    location: 'London',
    joined: 'Jan 2024',
    threadsCount: 24,
    repliesCount: 162,
    solutionsCount: 19
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    banner:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=75',
    online: true,
    illustrated: true,
    bio: 'Curating the weekly Journal digest, light-theme calibration, and community salons.',
    location: 'Kyoto',
    joined: 'May 2024',
    threadsCount: 14,
    repliesCount: 73,
    solutionsCount: 13
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Steward',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    banner:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=75',
    online: false,
    bio: 'Community handbooks, matte monitor testing, and medium-format film rolls.',
    location: 'Lyon',
    joined: 'Feb 2024',
    threadsCount: 16,
    repliesCount: 88,
    solutionsCount: 8
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Themes',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    banner:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=75',
    online: true,
    illustrated: true,
    bio: 'Palette math, contrast budgets, and 59 themes and counting.',
    location: 'Copenhagen',
    joined: 'Apr 2024',
    threadsCount: 21,
    repliesCount: 117,
    solutionsCount: 14
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'You',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    banner:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
    online: true,
    bio: 'Building calm software for curious teams.',
    location: 'Seattle',
    joined: 'Jan 2024',
    threadsCount: 12,
    repliesCount: 64,
    solutionsCount: 6
  }
}

export const INITIAL_THREADS: ForumThread[] = [
  {
    id: 't-1496',
    num: '#1496',
    channel: 'design',
    kind: 'question',
    title: 'Warm dark modes that still feel relaxing after eight hours',
    preview:
      'Why low-chroma espresso neutrals beat blue-slate glare every night.',
    authorId: 'maya',
    time: '4m',
    updatedLabel: 'Updated 4m ago',
    createdLabel: 'Dec 20 · 10:02 AM',
    createdAt: 1766224920,
    views: '4.1k',
    readTime: '3 min',
    pinned: true,
    solved: true,
    unread: false,
    saved: true,
    votes: 214,
    upvoted: true,
    tags: ['color', 'dark-mode', 'contrast'],
    relatedIds: ['t-1495', 't-1491', 't-1488'],
    opParagraphs: [
      'Most dark themes feel impressive for five seconds and tiring after an hour. Pure neon accents over cold blue-slate fight for attention on every line, while heavy brown shadows quickly turn muddy and dull.',
      'What finally clicked for us was anchoring the outer frame deep and clean, separating panels by subtle value steps instead of noisy textures, and limiting our warm caramel accent strictly to active focus states. See #1488 for the matching daylight polarity audit and #1491 for the nested hairline recipe.',
      'Open Appearance (`T`) in the bottom rail to compare **Espresso** against **Broadsheet**, **Vapor**, **Matcha**, and **Obsidian** — all 59 presets now follow the same luminance ladder.'
    ],
    figure: {
      src: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
      alt: 'Warm sunlit minimalist living room with timber shadows and plaster walls',
      caption:
        'Clean dark surfaces behave like sunlit timber: deep, quiet, and crisp enough that warm highlights stay effortless.'
    },
    code: {
      filename: 'themes/espresso.css',
      language: 'css',
      code: `:root {\n  --bg: #0e0b09;\n  --panel-bg: #15110e;\n  --surface: #1e1815;\n  --ink: #f4efe8;\n  --accent: #e59c4c;\n}`
    },
    reactions: [
      { emoji: '☕', count: 41, active: true },
      { emoji: '✨', count: 26, active: false }
    ],
    replies: [
      {
        id: 'r-1496-1',
        authorId: 'hana',
        time: '10:42 AM',
        createdAt: 1766227320,
        votes: 86,
        isSolution: true,
        paragraphs: [
          'Drop background film grain and keep saturation low on dark surfaces. Your eye reads clean luminance steps instantly — and the moment you put warm cream ink on deep roasted charcoal instead of pure white on gray, night reading stops feeling clinical.'
        ],
        reactions: [{ emoji: '💡', count: 19 }]
      },
      {
        id: 'r-1496-2',
        authorId: 'daniel',
        time: '11:04 AM',
        createdAt: 1766228640,
        votes: 38,
        paragraphs: [
          'Clean reply guide lines help just as much as color choice. Letting each non-last sibling draw its own tangent trunk removes overlapping alpha seams and works identically on Obsidian and Broadsheet (full breakdown in #1491):'
        ],
        code: {
          filename: 'forum/thread-lines.css',
          language: 'css',
          code: `.comment-children > .comment-node {\n  &:first-child > .branch-elbow { top: -18px; height: 35px; }\n  &:not(:last-child) > .sibling-trunk { top: 5px; bottom: -18px; }\n  &:last-child > .sibling-trunk { display: none; }\n}`
        },
        reactions: [{ emoji: '☕', count: 14 }],
        children: [
          {
            id: 'r-1496-2a',
            authorId: 'tomas',
            time: '11:15 AM',
            createdAt: 1766229300,
            votes: 22,
            upvoted: true,
            paragraphs: [
              'Giving every theme its own calibrated code-well surface made the biggest visual jump for me. Light modes finally read like crisp printed documentation instead of dark boxes stuck onto white paper.'
            ],
            children: [
              {
                id: 'r-1496-2a1',
                authorId: 'maya',
                time: '11:21 AM',
                createdAt: 1766229660,
                votes: 15,
                paragraphs: [
                  'Agreed — thanks @dokafor and @tlind for keeping all 59 presets tied to one contract instead of drifting per view.'
                ]
              }
            ]
          },
          {
            id: 'r-1496-2b',
            authorId: 'claire',
            time: '11:28 AM',
            createdAt: 1766230080,
            votes: 27,
            paragraphs: [
              '**Broadsheet** during the morning and **Espresso** at night is honestly the cleanest pairing I have worked in all year.'
            ]
          }
        ]
      }
    ]
  },
  {
    id: 't-1495',
    num: '#1495',
    channel: 'rfcs',
    kind: 'rfc',
    title: 'RFC: Derive every hover & rim ramp from one color-mix() contract',
    preview:
      'Replacing hard-coded per-view rgba() values across all 59 presets.',
    authorId: 'tomas',
    time: '16m',
    updatedLabel: 'Updated 16m ago',
    createdLabel: 'Dec 20 · 09:45 AM',
    createdAt: 1766223900,
    views: '2.9k',
    readTime: '4 min',
    pinned: false,
    solved: false,
    unread: true,
    saved: false,
    votes: 148,
    tags: ['tokens', 'themes', 'rfc'],
    relatedIds: ['t-1496', 't-1488', 't-1483'],
    opParagraphs: [
      'Across Forum, Social, Journal, and Chat we still carry a handful of hand-picked `rgba()` hover values tuned originally for Espresso. When someone switches to a pale paper theme like Broadsheet or Manila, those overlays flatten out or skew warm.',
      'This RFC proposes deriving every interactive row hover, subtle surface rim, and muted hairline from `color-mix(in srgb, var(--ink) ...%, transparent)`. That cuts ~40 KB of per-theme overrides while keeping dark/light parity automatic. Pair with @dokafor’s thread on composited transitions in #1494.',
      'Cast your vote below before Friday so we can lock the default for the v0.5 release notes.'
    ],
    code: {
      filename: 'tokens/surfaces.css',
      language: 'css',
      code: `:root {\n  --row-tint: color-mix(in srgb, var(--ink) 2.4%, transparent);\n  --rim-top: color-mix(in srgb, var(--ink) 8%, transparent);\n  --hairline: color-mix(in srgb, var(--ink) 11%, transparent);\n}`
    },
    poll: {
      question: 'Rollout strategy for unified color-mix() ramps',
      statusLabel: 'Review · Quorum 80%',
      closesIn: '2d left',
      options: [
        {
          id: 'rfc-ship',
          label: 'Ship as default in v0.5 across all views',
          votes: 54
        },
        {
          id: 'rfc-opt',
          label: 'Keep explicit overrides on high-contrast presets',
          votes: 29
        },
        {
          id: 'rfc-stage',
          label: 'Stage behind Social & Forum first, audit later',
          votes: 16
        }
      ]
    },
    reactions: [
      { emoji: '🎯', count: 31 },
      { emoji: '👍', count: 18 }
    ],
    replies: [
      {
        id: 'r-1495-1',
        authorId: 'daniel',
        time: '10:08 AM',
        createdAt: 1766225280,
        votes: 44,
        paragraphs: [
          'Strong +1 on shipping as default. Pure `color-mix()` in sRGB eliminates drift immediately and Social already proved it holds up across Espresso, Broadsheet, and Vapor without special cases.'
        ],
        children: [
          {
            id: 'r-1495-1a',
            authorId: 'hana',
            time: '10:19 AM',
            createdAt: 1766225940,
            votes: 19,
            paragraphs: [
              'One small check: on matte displays (see #1483), `2.4%` ink tint is a touch faint on Newsprint. `3.2%` reads crisper for hover states without feeling heavy.'
            ]
          }
        ]
      },
      {
        id: 'r-1495-2',
        authorId: 'maya',
        time: '10:35 AM',
        createdAt: 1766226900,
        votes: 26,
        paragraphs: [
          'Happy to approve once we expose `--row-tint` directly in the base token sheet so individual views stop inventing local alpha numbers.'
        ]
      }
    ]
  },
  {
    id: 't-1494',
    num: '#1494',
    channel: 'systems',
    kind: 'discussion',
    title: 'Keeping sidebar focus transitions locked to 120Hz',
    preview:
      'Gliding with translate3d instead of animating CSS grid tracks.',
    authorId: 'daniel',
    time: '28m',
    updatedLabel: 'Updated 28m ago',
    createdLabel: 'Dec 20 · 09:40 AM',
    createdAt: 1766223600,
    views: '1.8k',
    readTime: '2 min',
    unread: true,
    votes: 92,
    tags: ['performance', 'css', 'motion'],
    relatedIds: ['t-1491', 't-1495'],
    opParagraphs: [
      'Transitioning `grid-template-columns` forces the browser to reflow every line of prose on every animation frame during a sidebar toggle. On dense threads with nested code blocks, that dips immediately below 60fps on integrated laptop GPUs.',
      'Keeping the reading column composited and gliding sidebars with `transform: translate3d()` keeps frame times comfortably under 2ms with zero line-wrap jitter.'
    ],
    code: {
      filename: 'forum/layout.css',
      language: 'css',
      code: `.list-pane {\n  transform: translate3d(0, 0, 0);\n  transition: transform 280ms var(--ease), opacity 200ms ease;\n}\n\n.forum[data-zen='true'] .list-pane {\n  transform: translate3d(-100%, 0, 0);\n  opacity: 0;\n}`
    },
    reactions: [{ emoji: '🔥', count: 17 }],
    replies: [
      {
        id: 'r-1494-1',
        authorId: 'maya',
        time: '10:02 AM',
        createdAt: 1766224920,
        votes: 31,
        paragraphs: [
          'Pairing it with subtle scroll-bar gutter reservation keeps the prose dead-still at every desktop breakpoint.'
        ]
      },
      {
        id: 'r-1494-2',
        authorId: 'tomas',
        time: '10:15 AM',
        createdAt: 1766225700,
        votes: 18,
        paragraphs: [
          'Zero jitter on Safari and Chromium now. Focus mode (`F`) genuinely feels instant.'
        ]
      },
      {
        id: 'r-1494-3',
        authorId: 'claire',
        time: '10:34 AM',
        createdAt: 1766226840,
        votes: 12,
        paragraphs: [
          'Bonus: respecting `prefers-reduced-motion: reduce` collapses the transition automatically with zero extra scripting.'
        ]
      }
    ]
  },
  {
    id: 't-1491',
    num: '#1491',
    channel: 'systems',
    kind: 'question',
    title: 'Clean hanging reply trees without opaque patch boxes',
    preview:
      'Letting each non-last sibling draw its own tangent trunk rail.',
    authorId: 'tomas',
    time: '1h',
    updatedLabel: 'Updated 1h ago',
    createdLabel: 'Dec 20 · 08:50 AM',
    createdAt: 1766220600,
    views: '940',
    readTime: '2 min',
    solved: true,
    votes: 74,
    tags: ['layout', 'trees', 'css'],
    relatedIds: ['t-1496', 't-1494'],
    opParagraphs: [
      'Drawing a single full-height trunk line and covering the bottom tail with an opaque patch box breaks whenever themes use semi-transparent surfaces or subtle tint gradients.',
      'How are people terminating rounded L-branch connectors cleanly without hard-coding background masks? Context from @mayalin’s dark-mode thread #1496 applies here too.'
    ],
    code: {
      filename: 'forum/thread-lines.css',
      language: 'css',
      code: `.comment-children > .comment-node {\n  &:first-child > .branch-elbow { top: -18px; height: 35px; }\n  &:not(:last-child) > .sibling-trunk { top: 5px; bottom: -18px; }\n  &:last-child > .sibling-trunk { display: none; }\n}`
    },
    reactions: [{ emoji: '✨', count: 15 }],
    replies: [
      {
        id: 'r-1491-1',
        authorId: 'hana',
        time: '09:12 AM',
        createdAt: 1766221920,
        votes: 29,
        isSolution: true,
        paragraphs: [
          'Starting each sibling trunk at `top: 5px` hits the curved elbow tangent cleanly with zero alpha doubling and zero opaque masks.'
        ]
      },
      {
        id: 'r-1491-2',
        authorId: 'daniel',
        time: '09:28 AM',
        createdAt: 1766222880,
        votes: 14,
        paragraphs: [
          'And `:last-child` handles live inline replies automatically — appending a new node updates the rails with zero extra JavaScript.'
        ]
      }
    ]
  },
  {
    id: 't-1488',
    num: '#1488',
    channel: 'design',
    kind: 'discussion',
    title: 'Matching code-well polarity inside light themes',
    preview: 'Why dark bricks on bright paper break editorial calm.',
    authorId: 'hana',
    time: '3h',
    updatedLabel: 'Updated 3h ago',
    createdLabel: 'Dec 19 · 11:20 PM',
    createdAt: 1766186400,
    views: '1.2k',
    readTime: '3 min',
    unread: true,
    saved: true,
    votes: 63,
    tags: ['color', 'light-mode', 'typography'],
    relatedIds: ['t-1496', 't-1495', 't-1483'],
    opParagraphs: [
      'Leaving dark code blocks inside Broadsheet or Pure White paper themes punches heavy black rectangles right through your reading rhythm. Every time you scroll past a 4-line CSS block, your pupils have to readjust.',
      'Swapping `--code-bg`, `--code-bar`, and syntax accents per polarity ties every snippet seamlessly into the surrounding page, just like a well-typeset technical manual.'
    ],
    figure: {
      src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
      alt: 'Bright architectural courtyard with pale concrete, glass walls, and warm cedar beams',
      caption:
        'Balanced daylight tones hold hierarchy with slight value shifts rather than stark inverted slabs.'
    },
    reactions: [{ emoji: '👍', count: 22 }],
    replies: [
      {
        id: 'r-1488-1',
        authorId: 'claire',
        time: '11:44 PM',
        createdAt: 1766187840,
        votes: 21,
        paragraphs: [
          'Broadsheet with `#edece8` code wells reads like a clean print handbook.'
        ]
      },
      {
        id: 'r-1488-2',
        authorId: 'maya',
        time: '12:05 AM',
        createdAt: 1766189100,
        votes: 17,
        paragraphs: [
          'Huge polish win across all daylight presets — especially paired with @tlind’s RFC in #1495.'
        ]
      }
    ]
  },
  {
    id: 't-1483',
    num: '#1483',
    channel: 'questions',
    kind: 'question',
    title: 'Testing ivory and pure white contrast on matte monitors',
    preview:
      'Holding ink legible at forty percent daytime brightness.',
    authorId: 'claire',
    time: '6h',
    updatedLabel: 'Updated 6h ago',
    createdLabel: 'Dec 19 · 07:10 PM',
    createdAt: 1766171400,
    views: '810',
    readTime: '2 min',
    solved: true,
    saved: true,
    votes: 55,
    tags: ['contrast', 'accessibility', 'light-mode'],
    relatedIds: ['t-1488', 't-1495'],
    opParagraphs: [
      'Warm light themes turn muddy on matte office panels if muted text creeps too light. What minimum contrast floor keeps timestamps, thread numbers, and secondary captions crisp even at 40% daytime brightness?'
    ],
    reactions: [{ emoji: '💡', count: 9 }],
    replies: [
      {
        id: 'r-1483-1',
        authorId: 'maya',
        time: '07:42 PM',
        createdAt: 1766173320,
        votes: 24,
        isSolution: true,
        paragraphs: [
          'Aim for `>= 4.6:1` on `--ink-3` over `--panel-bg`, and separate the outer tray from the reading surface by at least 6 luminance points so Broadsheet and Manila never look washed out.'
        ]
      },
      {
        id: 'r-1483-2',
        authorId: 'tomas',
        time: '08:05 PM',
        createdAt: 1766174700,
        votes: 9,
        paragraphs: [
          'Daytime readability jumped immediately once we locked that floor into the palette generator.'
        ]
      }
    ]
  },
  {
    id: 't-1480',
    num: '#1480',
    channel: 'releases',
    kind: 'release',
    title: 'Release v0.4: Isolated theme picker, Social v2, and hairline rhythm',
    preview:
      'Summary of this week’s visual upgrades and keyboard shortcuts.',
    authorId: 'nina',
    time: '1d',
    updatedLabel: 'Updated 1d ago',
    createdLabel: 'Dec 18 · 04:30 PM',
    createdAt: 1766075400,
    views: '3.4k',
    readTime: '2 min',
    unread: false,
    votes: 132,
    tags: ['releases', 'themes', 'social'],
    relatedIds: ['t-1496', 't-1495'],
    opParagraphs: [
      'A focused release tightening our visual grammar across the workspace: **59 themes** now share one isolated picker (`T`), Social moved to a clean full-height hairline stream with live `#topic` and `@mention` parsing, and Forum gains live thread context, answer selection, and interactive RFC voting.',
      'Drop any regressions below or reference the specific thread number (`#1495`, `#1494`) so we can track fixes together.'
    ],
    reactions: [
      { emoji: '✨', count: 38, active: true },
      { emoji: '🔥', count: 24 }
    ],
    replies: [
      {
        id: 'r-1480-1',
        authorId: 'daniel',
        time: '1d',
        createdAt: 1766080000,
        votes: 16,
        paragraphs: [
          'Love how cohesive Social and Forum feel side by side now. Same calm typography, same single accent discipline.'
        ]
      }
    ]
  }
]
