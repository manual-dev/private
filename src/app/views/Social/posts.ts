import type { SocialPost } from './types.ts'

export const SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'p-themes',
    authorId: 'tomas',
    time: '3h',
    pinned: true,
    text: 'Finished pulling all 59 #themes into one isolated picker with zero duplicated CSS. Switching between Broadsheet and Vapor in one click feels unreal — tap any chip below to preview it live across the app.',
    likes: 84,
    reposts: 19,
    defaultLiked: true,
    swatches: [
      {
        id: 'espresso',
        name: 'Espresso',
        bg: '#15110e',
        surface: '#1e1815',
        accent: '#e59c4c',
        ink: '#f4efe8'
      },
      {
        id: 'broadsheet',
        name: 'Broadsheet',
        bg: '#f4efe6',
        surface: '#e8e0d2',
        accent: '#9a3412',
        ink: '#1f1b16'
      },
      {
        id: 'vapor',
        name: 'Vapor',
        bg: '#161124',
        surface: '#221a38',
        accent: '#e879f9',
        ink: '#f5f3ff'
      },
      {
        id: 'matcha',
        name: 'Matcha',
        bg: '#eef2ea',
        surface: '#e1e8da',
        accent: '#3f6212',
        ink: '#1d2618'
      },
      {
        id: 'obsidian',
        name: 'Obsidian',
        bg: '#0d0e11',
        surface: '#17191f',
        accent: '#7aa2f7',
        ink: '#eceff4'
      }
    ],
    threadNotes: [
      {
        id: 'tn-themes-2',
        time: '3h',
        text: 'Big credit to @dokafor for catching the runtime surface drift on light themes. Every single preset now derives hover, rim, and subtle tint ramps from one shared token contract. #changelog #design-systems'
      }
    ],
    replies: [
      {
        id: 'r-themes-1',
        authorId: 'maya',
        time: '2h',
        text: 'Broadsheet on long Blog reads is genuinely my new default. Zero eye strain.'
      },
      {
        id: 'r-themes-2',
        authorId: 'daniel',
        time: '2h',
        text: 'Dropping the redundant runtime variables shaved ~40 KB off every cold load too.'
      },
      {
        id: 'r-themes-3',
        authorId: 'claire',
        time: '1h',
        text: 'Does the picker respect prefers-color-scheme on first visit?'
      },
      {
        id: 'r-themes-4',
        authorId: 'tomas',
        time: '54m',
        text: 'Yep — falls back gracefully before your cookie is set, then pins your pick.'
      }
    ]
  },
  {
    id: 'p-sunlit',
    authorId: 'maya',
    time: '18m',
    text: 'Four o’clock light hit the drafting wall right while we were tuning the #design-systems shadow ramp. Turns out one subtle top rim beats three stacked drop shadows every time. #studio',
    likes: 47,
    reposts: 8,
    defaultSaved: true,
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
        alt: 'Sunlit minimalist interior with warm afternoon shadows crossing neutral plaster walls and a low wooden drafting table.',
        caption:
          'Drafting room around 4:10pm — testing surface contrast against natural shadows.',
        meta: '35mm · f/2.8 · ISO 200'
      }
    ],
    replies: [
      {
        id: 'r-sunlit-1',
        authorId: 'hana',
        time: '9m',
        text: 'That warm plaster tone practically matches the Espresso hairline ramp.'
      }
    ]
  },
  {
    id: 'p-tokens',
    authorId: 'daniel',
    time: '1h',
    text: 'Replaced every hard-coded hover alpha across Forum, Chat, and Blog with a single color-mix() surface recipe. Light #themes stopped looking washed out immediately. #changelog #design-systems',
    likes: 63,
    reposts: 24,
    defaultReposted: true,
    code: {
      filename: 'tokens/surfaces.css',
      language: 'css',
      code: `.row-interactive {\n  background: transparent;\n  border-bottom: 1px solid var(--line-soft);\n  transition: background 140ms var(--ease);\n}\n\n.row-interactive:hover {\n  background: color-mix(\n    in srgb,\n    var(--ink) 2.2%,\n    transparent\n  );\n}`
    },
    replies: [
      {
        id: 'r-tokens-1',
        authorId: 'tomas',
        time: '48m',
        text: 'Huge win for White and Newsprint — those two were the trickiest to balance.'
      },
      {
        id: 'r-tokens-2',
        authorId: 'nina',
        time: '32m',
        text: 'Using the exact same hairline row rhythm across Social now too.'
      }
    ]
  },
  {
    id: 'p-poll',
    authorId: 'hana',
    time: '2h',
    text: 'Quick pulse before we publish Friday’s #studio issue — what rhythm feels best for the weekly community digest? Tag @hsato if you have a section idea.',
    likes: 31,
    reposts: 6,
    poll: {
      question: 'Default weekly digest cadence',
      closesIn: '18h left',
      options: [
        {
          id: 'opt-fri',
          label: 'Friday morning roundup (5 picks)',
          votes: 46
        },
        {
          id: 'opt-sun',
          label: 'Sunday slow-read edition (2 essays)',
          votes: 34
        },
        {
          id: 'opt-wed',
          label: 'Mid-week brief + Friday photo log',
          votes: 19
        },
        {
          id: 'opt-live',
          label: 'No schedule — only when curated',
          votes: 12
        }
      ]
    },
    replies: [
      {
        id: 'r-poll-1',
        authorId: 'claire',
        time: '1h',
        text: 'Sunday slow-read with coffee is unbeatable, even if Friday wins.'
      }
    ]
  },
  {
    id: 'p-gallery',
    authorId: 'claire',
    time: '4h',
    text: 'Three frames from this week’s location scout — concrete courtyard, desk rig after rain, and the quiet ferry crossing back west. #photography #studio',
    likes: 92,
    reposts: 15,
    defaultSaved: true,
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
        alt: 'Modern architectural courtyard framed by clean glass walls, pale concrete, and warm cedar beams at sunrise.',
        caption: 'West wing courtyard at dawn.',
        meta: '28mm · f/4'
      },
      {
        src: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
        alt: 'Minimal desk setup with open silver laptop sitting in diffuse window light beside a ceramic mug.',
        caption: 'Field editing setup between shoots.',
        meta: '50mm · f/2'
      },
      {
        src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
        alt: 'Calm alpine lake at dusk mirroring distant mountain silhouettes under soft layered clouds.',
        caption: 'Last light over the north channel.',
        meta: '85mm · f/5.6'
      }
    ],
    replies: []
  },
  {
    id: 'p-quote',
    authorId: 'tomas',
    repostedBy: 'Nina Alvarez',
    time: '6h',
    text: 'Re-reading this every release cycle. Whenever a view starts feeling noisy, dropping one outer card box or decorative chip solves half the tension immediately. #typography #design-systems',
    likes: 58,
    reposts: 14,
    quote: {
      authorId: 'maya',
      time: 'Yesterday',
      text: 'Typography, alignment, and whitespace carry ninety percent of hierarchy. Reserve filled accent color for the one thing the user actually came to do.'
    },
    replies: [
      {
        id: 'r-quote-1',
        authorId: 'maya',
        time: '5h',
        text: 'Hairline separators beat floating boxes every single time in chronological feeds.'
      }
    ]
  },
  {
    id: 'p-blog-link',
    authorId: 'maya',
    time: '9h',
    text: 'New post is live on the Blog — covers our contrast floor, why rail icons never pulse unnecessarily, and how @tlind tests dark/light #themes side by side. #typography',
    likes: 76,
    reposts: 21,
    link: {
      href: '/blog',
      domain: 'blog · post',
      title: 'Quiet interfaces and the discipline of one accent',
      excerpt:
        'A field guide to building dense creative tools that still breathe across fifty-nine color presets without turning every toolbar into a rainbow.',
      meta: '7 min read · 4 diagrams',
      image:
        'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80'
    },
    replies: []
  },
  {
    id: 'p-night',
    authorId: 'claire',
    time: '1d',
    text: 'Late walk back past the station after the townhall rehearsal. Neon bounces differently off wet asphalt right after midnight. #photography',
    likes: 118,
    reposts: 17,
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
        alt: 'Rain-slicked Tokyo side street at night illuminated by warm amber lanterns and violet storefront signage.',
        caption: 'Side street off Shibuya Crossing, 12:20am.',
        meta: '35mm · f/1.4 · ISO 1600'
      }
    ],
    replies: [
      {
        id: 'r-night-1',
        authorId: 'daniel',
        time: '20h',
        text: 'Pretty sure this photo single-handedly inspired the Vapor and Dusk themes.'
      },
      {
        id: 'r-night-2',
        authorId: 'tomas',
        time: '19h',
        text: 'Can confirm — sampled the amber sign reflection directly for Dusk.'
      }
    ]
  }
]

export const ARRIVAL_POSTS: SocialPost[] = [
  {
    id: 'p-arr-1',
    authorId: 'hana',
    time: 'Just now',
    text: 'Added three new essays to this Sunday’s reading queue — including an annotated teardown of Swiss train timetables and #typography on e-ink displays. #studio',
    likes: 9,
    reposts: 2,
    replies: []
  },
  {
    id: 'p-arr-2',
    authorId: 'daniel',
    time: '2m',
    text: 'Benchmark note: inline `@mention` and `#topic` parsing on the server renders zero layout shift across all 8 threads in under 0.4ms. #changelog',
    likes: 14,
    reposts: 4,
    replies: []
  }
]
