export type EssayCategory = 'Design' | 'Engineering' | 'Craft'
export type IndexFilter = 'all' | EssayCategory | 'Saved'
export type ReaderFont = 'serif' | 'sans'
export type ReaderSize = 'sm' | 'md' | 'lg'
export type ReaderWidth = 'narrow' | 'normal' | 'wide'
export type IndexLayout = 'list' | 'grid'

export interface JournalAuthor {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated?: boolean
}

export interface EssayBlock {
  id: string
  type: 'p' | 'h2' | 'quote' | 'code' | 'note'
  text: string
  cite?: string
  filename?: string
  lang?: string
}

export interface EssayResponse {
  id: string
  authorId: string
  time: string
  text: string
  likes: number
}

export interface JournalEssay {
  id: string
  issue: string
  title: string
  subtitle: string
  category: EssayCategory
  authorId: string
  date: string
  readMin: number
  image: string
  imageCaption: string
  alt: string
  tags: string[]
  progress: number
  saved: boolean
  claps: number
  blocks: EssayBlock[]
  responses: EssayResponse[]
}

export interface SavedHighlight {
  id: string
  essayId: string
  blockId: string
  excerpt: string
  note: string
  createdAt: string
}

export interface JournalInitialPayload {
  currentUserId: string
  authors: Record<string, JournalAuthor>
  essays: JournalEssay[]
  initialHighlights: SavedHighlight[]
}

export const CURRENT_USER_ID = 'nina'

export const AUTHORS: Record<string, JournalAuthor> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Writing about calm dark surfaces, color polarity, and tactile reading tools.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Layout performance, compositor animations, and crisp browser internals.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    bio: 'Curating the weekly Journal digest, light calibration, and visual essays.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Typography rhythm, contrast science, and print-inspired UI craft.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    bio: 'Color math, syntax well polarity, and late-night theme testing.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Editing long-form essays and community salons across the studio.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const INITIAL_ESSAYS: JournalEssay[] = [
  {
    id: 'e-1',
    issue: 'Issue 14',
    title: 'Designing dark reading surfaces that stay quiet for hours',
    subtitle:
      'Why lowering surface contrast, retiring static noise overlays, and letting warm highlights whisper cuts late-night reading fatigue dramatically.',
    category: 'Design',
    authorId: 'maya',
    date: 'Dec 20, 2026',
    readMin: 7,
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    imageCaption: 'Afternoon timber light — the reference tone curve behind Espresso.',
    alt: 'Warm sunlit living room with timber shadows',
    tags: ['color', 'reading', 'dark-mode'],
    progress: 38,
    saved: true,
    claps: 42,
    blocks: [
      {
        id: 'e1-p1',
        type: 'p',
        text: 'Most dark modes fail the exact moment you settle in to read a thousand words. Pure white text on pitch black creates a subtle halo that forces your pupils to constantly renegotiate brightness across every paragraph.'
      },
      {
        id: 'e1-p2',
        type: 'p',
        text: 'A publication isn’t a poster — readers arrive on wildly different monitors, ambient rooms, and energy levels. Opening the Aa control lets anyone flip between editorial serif and crisp sans, step text size cleanly, or narrow the line measure without breaking margin alignment.'
      },
      {
        id: 'e1-h1',
        type: 'h2',
        text: 'Retire the card box, keep the hairline'
      },
      {
        id: 'e1-p3',
        type: 'p',
        text: 'When every essay, tag, and sidebar item sits inside its own rounded border, your eye spends half its effort tracking boxes instead of ideas. Swapping nested containers for single-pixel color-mix() hairlines restores instant visual calm across both dark and paper-light themes.'
      },
      {
        id: 'e1-q1',
        type: 'quote',
        text: 'Good reading software disappears around the sentence — the chrome should feel like quiet margin paper, never a dashboard widget.',
        cite: 'Studio Calibration Notes, Autumn 2026'
      },
      {
        id: 'e1-h2',
        type: 'h2',
        text: 'Calibrating the warm ink ramp'
      },
      {
        id: 'e1-p4',
        type: 'p',
        text: 'We dropped background grain entirely and moved to four deliberate ink levels: primary headlines near warm ivory, body copy relaxed one full step softer, secondary metadata tuned for effortless scanning, and faint hairlines derived straight from the text token.'
      },
      {
        id: 'e1-c1',
        type: 'code',
        filename: 'espresso.css',
        lang: 'css',
        text: `:root {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --ink: #f4efe8;
  --ink-2: #c9bbac;
  --line-hair: color-mix(in srgb, var(--ink) 9%, transparent);
}`
      },
      {
        id: 'e1-n1',
        type: 'note',
        text: 'Click any paragraph while reading to save a highlight or attach a private margin note — it stays indexed in your Notes shelf across every essay.'
      }
    ],
    responses: [
      {
        id: 'er-1',
        authorId: 'claire',
        time: '2h ago',
        text: 'Switching to serif at 17px on Broadsheet genuinely changed how long I stay on a page without skimming.',
        likes: 6
      },
      {
        id: 'er-2',
        authorId: 'daniel',
        time: '48m ago',
        text: 'Dropping the noise overlay also cut software repaint time on older laptops noticeably.',
        likes: 4
      }
    ]
  },
  {
    id: 'e-2',
    issue: 'Issue 13',
    title: 'Compositor-first layouts: why smooth sidebars avoid grid reflow',
    subtitle:
      'Replacing animated track widths with transform glides and cached measurements so scrolling stays locked to 120Hz on integrated laptops.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Dec 16, 2026',
    readMin: 6,
    image:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Testing 120Hz drawer transforms on a matte daylight display.',
    alt: 'Minimalist laptop workspace setup near natural window light',
    tags: ['performance', 'css'],
    progress: 0,
    saved: true,
    claps: 31,
    blocks: [
      {
        id: 'e2-p1',
        type: 'p',
        text: 'Nothing breaks the illusion of a refined web app faster than a drawer or progress bar that stutters midway across the screen. Almost always, the culprit is animating a layout property like width, margin, or grid-template-columns.'
      },
      {
        id: 'e2-h1',
        type: 'h2',
        text: 'ScaleX beats width every time'
      },
      {
        id: 'e2-p2',
        type: 'p',
        text: 'Even the thin reading-progress bar along the top of this essay updates via transform: scaleX() with transform-origin: left. The compositor updates a single GPU layer per frame without invalidating text wrapping or sibling metrics.'
      },
      {
        id: 'e2-c1',
        type: 'code',
        filename: 'progress.css',
        lang: 'css',
        text: `.reading-progress {
  position: sticky;
  top: 0;
  height: 2px;
  transform-origin: left center;
  transform: scaleX(var(--read-ratio, 0));
  background: var(--accent);
}`
      },
      {
        id: 'e2-q1',
        type: 'quote',
        text: 'Smoothness is a courtesy to the reader’s attention — animation should confirm orientation, never demand applause.',
        cite: 'Performance Field Guide'
      }
    ],
    responses: [
      {
        id: 'er-21',
        authorId: 'tomas',
        time: 'Yesterday',
        text: 'Migrated our inline polls to scaleX too — instant difference during rapid voting.',
        likes: 5
      }
    ]
  },
  {
    id: 'e-3',
    issue: 'Issue 12',
    title: 'What alpine photography taught us about light theme contrast',
    subtitle:
      'Balanced mid-tones prevent glare on bright displays without flattening an entire paper surface into dull beige.',
    category: 'Craft',
    authorId: 'claire',
    date: 'Dec 11, 2026',
    readMin: 5,
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'High-altitude daylight balance across rock shadow and reflective water.',
    alt: 'Calm alpine lake reflecting sunlit mountain peaks',
    tags: ['color', 'accessibility'],
    progress: 100,
    saved: false,
    claps: 27,
    blocks: [
      {
        id: 'e3-p1',
        type: 'p',
        text: 'Landscape photographers spend decades protecting highlight detail so snow never clips into a featureless white slab. Digital paper themes deserve the exact same respect.'
      },
      {
        id: 'e3-h1',
        type: 'h2',
        text: 'Anchor the ink before warming the sheet'
      },
      {
        id: 'e3-p2',
        type: 'p',
        text: 'When Broadsheet drops its background temperature by just a whisper, dark charcoal headlines carry generous contrast while subtle crimson accents behave like editorial ink stamps rather than neon alerts.'
      }
    ],
    responses: []
  },
  {
    id: 'e-4',
    issue: 'Issue 11',
    title: 'Neon restraint: letting tiny accents carry dark rooms',
    subtitle:
      'Notes from Tokyo street photography on framing deep shadow pools so luminous signals read in a single calm glance.',
    category: 'Design',
    authorId: 'hana',
    date: 'Dec 04, 2026',
    readMin: 8,
    image:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Evening rain in Shinjuku — tiny saturated signals inside quiet shadows.',
    alt: 'Rainy night street in Tokyo lit by glowing neon signage',
    tags: ['color', 'dark-mode'],
    progress: 22,
    saved: false,
    claps: 38,
    blocks: [
      {
        id: 'e4-p1',
        type: 'p',
        text: 'In dense cities at night, signage stays legible precisely because the surrounding asphalt absorbs everything else. UI accents obey the exact same physics.'
      },
      {
        id: 'e4-h1',
        type: 'h2',
        text: 'One color for intent, zero colors for decoration'
      },
      {
        id: 'e4-p2',
        type: 'p',
        text: 'Reserve your accent token for active position, live progress, and primary action. When static category badges stop competing for attention, every interactive affordance becomes unmistakably clear.'
      }
    ],
    responses: []
  },
  {
    id: 'e-5',
    issue: 'Issue 10',
    title: 'Matching code-well polarity inside print-inspired interfaces',
    subtitle:
      'Why hardcoded black bricks punch holes straight through light essays — and how light tonal syntax wells fix rhythm immediately.',
    category: 'Engineering',
    authorId: 'tomas',
    date: 'Nov 28, 2026',
    readMin: 4,
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Concrete, glass, and calm recessed surfaces without harsh contrast seams.',
    alt: 'Minimalist concrete and glass architectural residence',
    tags: ['css', 'reading'],
    progress: 0,
    saved: false,
    claps: 19,
    blocks: [
      {
        id: 'e5-p1',
        type: 'p',
        text: 'Whenever a light paper blog drops a hardcoded #1e1e1e terminal block in the middle of an essay, your eyes have to re-adapt to dark contrast twice per screen. Matching code polarity to the page keeps reading effortless.'
      },
      {
        id: 'e5-p2',
        type: 'p',
        text: 'Recessed input wells paired with theme-scoped syntax colors preserve clear hierarchy without tearing a bright page in half.'
      }
    ],
    responses: []
  }
]

export const INITIAL_HIGHLIGHTS: SavedHighlight[] = [
  {
    id: 'hl-1',
    essayId: 'e-1',
    blockId: 'e1-q1',
    excerpt:
      'Good reading software disappears around the sentence — the chrome should feel like quiet margin paper, never a dashboard widget.',
    note: 'Core principle for Forum, Hangouts, Chat, and Journal passes.',
    createdAt: 'Dec 21'
  },
  {
    id: 'hl-2',
    essayId: 'e-2',
    blockId: 'e2-p2',
    excerpt:
      'The compositor updates a single GPU layer per frame without invalidating text wrapping or sibling metrics.',
    note: 'Verify all progress bars use scaleX rather than width.',
    createdAt: 'Dec 18'
  }
]

const WORD_SPLIT_RE = /\s+/

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(WORD_SPLIT_RE).filter(Boolean).length
}

export function estimateReadMin(text: string): number {
  const words = countWords(text)
  return Math.max(1, Math.ceil(words / 220))
}

export function getTagCounts(essays: JournalEssay[]): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>()
  for (const essay of essays) {
    for (const tag of essay.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1)
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function filterEssays(
  essays: JournalEssay[],
  filter: IndexFilter,
  query: string,
  tag: string | null
): JournalEssay[] {
  const q = query.trim().toLowerCase()
  return essays.filter((e) => {
    if (filter === 'Saved' && !e.saved) return false
    if (filter !== 'all' && filter !== 'Saved' && e.category !== filter) return false
    if (tag && !e.tags.includes(tag)) return false
    if (q) {
      const hay = `${e.title} ${e.subtitle} ${e.category} ${e.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function serializeInitialData(): string {
  const payload: JournalInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    authors: AUTHORS,
    essays: INITIAL_ESSAYS,
    initialHighlights: INITIAL_HIGHLIGHTS
  }
  return JSON.stringify(payload)
}
