export type EssayCategory = 'Design' | 'Engineering' | 'Craft'
export type IndexFilter = 'all' | EssayCategory | 'Saved'
export type LengthFilter = 'any' | 'short' | 'long' | 'audio'
export type ReaderFont = 'serif' | 'sans'
export type ReaderSize = 'sm' | 'md' | 'lg' | 'xl'
export type ReaderWidth = 'narrow' | 'normal' | 'wide'
export type ReaderTone = 'default' | 'sepia' | 'contrast'
export type IndexLayout = 'list' | 'grid'
export type HighlightColor = 'amber' | 'sage' | 'slate'

export interface JournalAuthor {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illustrated?: boolean
}

export interface JournalSeries {
  id: string
  roman: string
  title: string
  subtitle: string
  essayIds: string[]
}

export interface EssayFootnote {
  id: string
  num: number
  text: string
  refLabel?: string
}

export interface EssayBlock {
  id: string
  type: 'p' | 'h2' | 'quote' | 'code' | 'note'
  text: string
  cite?: string
  filename?: string
  lang?: string
  footnoteNums?: number[]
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
  audioMin?: number
  seriesId?: string
  seriesPart?: number
  image: string
  imageCaption: string
  alt: string
  tags: string[]
  keyPoints: string[]
  pullQuote?: string
  progress: number
  lastSectionId?: string
  saved: boolean
  claps: number
  blocks: EssayBlock[]
  footnotes: EssayFootnote[]
  responses: EssayResponse[]
}

export interface SavedHighlight {
  id: string
  essayId: string
  blockId: string
  excerpt: string
  note: string
  color: HighlightColor
  createdAt: string
}

export interface JournalInitialPayload {
  currentUserId: string
  authors: Record<string, JournalAuthor>
  series: JournalSeries[]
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
    bio: 'Writing about calm dark surfaces, color polarity science, and tactile long-form reading tools.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Layout performance, compositor animations, and crisp browser rendering internals.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial Director',
    bio: 'Curating the weekly Journal issue, light calibration essays, and photographic dispatches.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Type & Systems',
    bio: 'Typographic rhythm, reading contrast research, and print-inspired digital editions.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend Craft',
    bio: 'Color math, syntax-well polarity, and testing editorial interfaces past midnight.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Managing Editor',
    bio: 'Editing long-form essays and community salons across the studio.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const INITIAL_SERIES: JournalSeries[] = [
  {
    id: 'surface-craft',
    roman: 'I',
    title: 'Surface Craft',
    subtitle: 'Dark rooms, warm ink ramps, and zero visual glare for sustained reading.',
    essayIds: ['e-1', 'e-4', 'e-3']
  },
  {
    id: 'layout-physics',
    roman: 'II',
    title: 'Layout Physics',
    subtitle: 'Keeping scrolls, drawers, and progress tracks locked smoothly to 120Hz.',
    essayIds: ['e-2', 'e-6']
  },
  {
    id: 'print-digital',
    roman: 'III',
    title: 'Print to Screen',
    subtitle: 'Borrowing centuries of editorial hierarchy — footnotes, drop caps, and measure.',
    essayIds: ['e-5', 'e-7']
  }
]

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
    readMin: 8,
    audioMin: 7,
    seriesId: 'surface-craft',
    seriesPart: 1,
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    imageCaption: 'Afternoon timber light — the reference tone curve behind Espresso.',
    alt: 'Warm sunlit living room with timber shadows',
    tags: ['color', 'reading', 'dark-mode'],
    keyPoints: [
      'Pure white on pitch black creates halation; shifting ink one step warmer eliminates pupil strain.',
      'Replace nested card borders with single-pixel color-mix() hairlines to restore page calm.',
      'Reserve your accent token exclusively for active state, progress, and intentional reader action.'
    ],
    pullQuote:
      'Good reading software disappears around the sentence — the chrome should feel like quiet margin paper, never a dashboard widget.',
    progress: 38,
    lastSectionId: 'e1-h1',
    saved: true,
    claps: 64,
    blocks: [
      {
        id: 'e1-p1',
        type: 'p',
        text: 'Most dark modes fail the exact moment you settle in to read a thousand words. Pure white text on pitch black creates a subtle halo that forces your pupils to constantly renegotiate brightness across every paragraph.',
        footnoteNums: [1]
      },
      {
        id: 'e1-p2',
        type: 'p',
        text: 'A publication is not a poster — readers arrive on wildly different monitors, ambient rooms, and energy levels. Opening the Aa control lets anyone flip between editorial serif and crisp sans, shift into a gentle sepia paper wash, or narrow the line measure without breaking margin alignment.'
      },
      {
        id: 'e1-h1',
        type: 'h2',
        text: 'Retire the card box, keep the hairline'
      },
      {
        id: 'e1-p3',
        type: 'p',
        text: 'When every essay, tag, and sidebar item sits inside its own rounded border, your eye spends half its effort tracking boxes instead of ideas. Swapping nested containers for single-pixel color-mix() hairlines restores instant visual calm across both dark and paper-light themes.',
        footnoteNums: [2]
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
        id: 'e1-p5',
        type: 'p',
        text: 'The result is noticeable inside thirty seconds. Scrolling through a two-thousand-word essay stops feeling like scanning a control panel and begins to resemble turning unhurried pages under a warm desk lamp.'
      },
      {
        id: 'e1-n1',
        type: 'note',
        text: 'Click any paragraph or quote while reading to capture a color-coded highlight and margin note — then export your full notebook as Markdown from the Notes shelf.'
      }
    ],
    footnotes: [
      {
        id: 'e1-fn1',
        num: 1,
        text: 'Halation occurs when high-luminance text bleeds slightly onto dark backgrounds, especially for astigmatic eyes on OLED panels.',
        refLabel: 'Visual Comfort Study, 2024'
      },
      {
        id: 'e1-fn2',
        num: 2,
        text: 'Using color-mix(in srgb, var(--ink) 9%, transparent) lets a single hairline rule adapt seamlessly across light paper and dark obsidian palettes.'
      }
    ],
    responses: [
      {
        id: 'er-1',
        authorId: 'claire',
        time: '2h ago',
        text: 'Switching to serif at 17px on Broadsheet genuinely changed how long I stay on a page without skimming.',
        likes: 9
      },
      {
        id: 'er-2',
        authorId: 'daniel',
        time: '48m ago',
        text: 'Dropping the noise overlay also cut software repaint time on older laptops noticeably.',
        likes: 5
      }
    ]
  },
  {
    id: 'e-2',
    issue: 'Issue 14',
    title: 'Compositor-first layouts: why smooth sidebars avoid grid reflow',
    subtitle:
      'Replacing animated track widths with transform glides and cached measurements so scrolling stays locked to 120Hz on integrated laptops.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Dec 18, 2026',
    readMin: 6,
    audioMin: 6,
    seriesId: 'layout-physics',
    seriesPart: 1,
    image:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Testing 120Hz drawer transforms on a matte daylight display.',
    alt: 'Minimalist laptop workspace setup near natural window light',
    tags: ['performance', 'css'],
    keyPoints: [
      'Animating width or grid-template-columns invalidates layout across every child node on every frame.',
      'scaleX() and translate3d() execute entirely on the compositor thread without triggering reflow.',
      'Reserve layout transitions for discrete state switches; let continuous feedback run on GPU layers.'
    ],
    pullQuote:
      'Smoothness is a courtesy to the reader’s attention — animation should confirm orientation, never demand applause.',
    progress: 0,
    saved: true,
    claps: 41,
    blocks: [
      {
        id: 'e2-p1',
        type: 'p',
        text: 'Nothing breaks the illusion of a refined web publication faster than a drawer or progress bar that stutters midway across the screen. Almost always, the culprit is animating a layout property like width, margin, or grid-template-columns.'
      },
      {
        id: 'e2-h1',
        type: 'h2',
        text: 'ScaleX beats width every time'
      },
      {
        id: 'e2-p2',
        type: 'p',
        text: 'Even the thin reading-progress bar along the top of this essay updates via transform: scaleX() with transform-origin: left. The compositor updates a single GPU layer per frame without invalidating text wrapping or sibling metrics.',
        footnoteNums: [1]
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
    footnotes: [
      {
        id: 'e2-fn1',
        num: 1,
        text: 'On a 120Hz display the frame budget is just 8.3ms — leaving zero slack for forced synchronous layout passes.'
      }
    ],
    responses: [
      {
        id: 'er-21',
        authorId: 'tomas',
        time: 'Yesterday',
        text: 'Migrated our inline polls to scaleX too — instant difference during rapid voting.',
        likes: 6
      }
    ]
  },
  {
    id: 'e-3',
    issue: 'Issue 13',
    title: 'What alpine photography taught us about light theme contrast',
    subtitle:
      'Balanced mid-tones prevent glare on bright displays without flattening an entire paper surface into dull beige.',
    category: 'Craft',
    authorId: 'claire',
    date: 'Dec 11, 2026',
    readMin: 5,
    seriesId: 'surface-craft',
    seriesPart: 3,
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'High-altitude daylight balance across rock shadow and reflective water.',
    alt: 'Calm alpine lake reflecting sunlit mountain peaks',
    tags: ['color', 'accessibility'],
    keyPoints: [
      'Pure #ffffff backgrounds blow out subtle typographic contrast on bright monitors.',
      'Warming the sheet by 3–4% luminance lets charcoal headlines feel printed, not backlit.',
      'Editorial crimson or terracotta accents behave like ink stamps rather than neon alerts.'
    ],
    progress: 100,
    saved: false,
    claps: 33,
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
    footnotes: [],
    responses: []
  },
  {
    id: 'e-4',
    issue: 'Issue 13',
    title: 'Neon restraint: letting tiny accents carry dark rooms',
    subtitle:
      'Notes from Tokyo street photography on framing deep shadow pools so luminous signals read in a single calm glance.',
    category: 'Design',
    authorId: 'hana',
    date: 'Dec 04, 2026',
    readMin: 9,
    audioMin: 8,
    seriesId: 'surface-craft',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Evening rain in Shinjuku — tiny saturated signals inside quiet shadows.',
    alt: 'Rainy night street in Tokyo lit by glowing neon signage',
    tags: ['color', 'dark-mode'],
    keyPoints: [
      'Saturation works only relative to the calm neutral area surrounding it.',
      'Limit luminous accents to interactive intent: active tab, live progress, primary CTA.',
      'Removing decorative badges immediately sharpens scanning across index pages.'
    ],
    progress: 22,
    lastSectionId: 'e4-h1',
    saved: false,
    claps: 52,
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
    footnotes: [],
    responses: []
  },
  {
    id: 'e-5',
    issue: 'Issue 12',
    title: 'Matching code-well polarity inside print-inspired interfaces',
    subtitle:
      'Why hardcoded black bricks punch holes straight through light essays — and how light tonal syntax wells fix rhythm immediately.',
    category: 'Engineering',
    authorId: 'tomas',
    date: 'Nov 28, 2026',
    readMin: 4,
    seriesId: 'print-digital',
    seriesPart: 1,
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Concrete, glass, and calm recessed surfaces without harsh contrast seams.',
    alt: 'Minimalist concrete and glass architectural residence',
    tags: ['css', 'reading'],
    keyPoints: [
      'Dark terminal bricks inside light essays force pupils to re-adapt twice per scroll.',
      'Tonal recessed wells keep code distinct while honoring the surrounding page temperature.'
    ],
    progress: 0,
    saved: false,
    claps: 24,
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
    footnotes: [],
    responses: []
  },
  {
    id: 'e-6',
    issue: 'Issue 12',
    title: 'Why line measure matters more than typeface choice',
    subtitle:
      'A field study on eye-return fatigue showing how capping prose between 58 and 68 characters unlocks effortless long-form rhythm.',
    category: 'Craft',
    authorId: 'daniel',
    date: 'Nov 21, 2026',
    readMin: 11,
    audioMin: 10,
    seriesId: 'layout-physics',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Printed broadsheets solved optimal reading measure centuries before monitors.',
    alt: 'Open antique book pages illuminated by soft side light',
    tags: ['reading', 'typography'],
    keyPoints: [
      'Lines beyond 78 characters cause readers to accidentally re-read or skip the next row.',
      'Generous line-height (1.72–1.8) gives Newsreader serifs space to breathe without floating apart.',
      'Narrowing measure slightly on large monitors feels intimate rather than cramped.'
    ],
    progress: 0,
    saved: false,
    claps: 47,
    blocks: [
      {
        id: 'e6-p1',
        type: 'p',
        text: 'Ask ten designers why an article feels exhausting and nine will blame the font. Yet set that exact same typeface across a 1200px full-bleed column and even the finest Garamond becomes a marathon of horizontal neck movement.'
      },
      {
        id: 'e6-h1',
        type: 'h2',
        text: 'The sixty-five character sweet spot'
      },
      {
        id: 'e6-p2',
        type: 'p',
        text: 'Bookbinders converged on roughly 62–68 characters per line centuries ago because the human eye tracks that return jump subconsciously. On the web, CSS ch units let us protect that rhythm regardless of viewport width.',
        footnoteNums: [1]
      },
      {
        id: 'e6-q1',
        type: 'quote',
        text: 'Measure sets the tempo of reading; every extra twelve characters slows comprehension before the reader notices why.',
        cite: 'Journal Typography Notes'
      }
    ],
    footnotes: [
      {
        id: 'e6-fn1',
        num: 1,
        text: 'Remember that 1ch measures the width of the glyph "0" — proportional serif lowercase words pack roughly 10–15% tighter.'
      }
    ],
    responses: []
  },
  {
    id: 'e-7',
    issue: 'Issue 11',
    title: 'In defense of footnotes, marginalia, and slow publishing',
    subtitle:
      'What social feeds lost when they flattened every idea into a single linear column — and how digital editions bring layered reading back.',
    category: 'Craft',
    authorId: 'nina',
    date: 'Nov 14, 2026',
    readMin: 7,
    audioMin: 7,
    seriesId: 'print-digital',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=82',
    imageCaption: 'Quiet library stacks where annotations become part of the object itself.',
    alt: 'Warm library bookshelves receding into quiet depth',
    tags: ['reading', 'typography', 'craft'],
    keyPoints: [
      'Footnotes keep primary arguments clean while honoring nuance for curious readers.',
      'Personal highlights turn a one-way article into a durable personal commonplace book.',
      'Issue-based cadence creates anticipation instead of an endless algorithmic treadmill.'
    ],
    progress: 0,
    saved: false,
    claps: 59,
    blocks: [
      {
        id: 'e7-p1',
        type: 'p',
        text: 'A great essay operates on two tracks at once: the main current carrying the thesis forward, and the quiet side-channel of caveats, sources, and tangents that reward anyone who leans closer.'
      },
      {
        id: 'e7-h1',
        type: 'h2',
        text: 'A commonplace book inside the browser'
      },
      {
        id: 'e7-p2',
        type: 'p',
        text: 'When readers can underline a sentence, attach a private thought, and export the entire notebook as Markdown, the blog stops acting like disposable content and starts behaving like a living shelf.'
      }
    ],
    footnotes: [],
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
    color: 'amber',
    createdAt: 'Dec 21'
  },
  {
    id: 'hl-2',
    essayId: 'e-2',
    blockId: 'e2-p2',
    excerpt:
      'The compositor updates a single GPU layer per frame without invalidating text wrapping or sibling metrics.',
    note: 'Verify all progress bars use scaleX rather than width.',
    color: 'sage',
    createdAt: 'Dec 18'
  },
  {
    id: 'hl-3',
    essayId: 'e-6',
    blockId: 'e6-q1',
    excerpt:
      'Measure sets the tempo of reading; every extra twelve characters slows comprehension before the reader notices why.',
    note: 'Default reader width stays locked at 66ch.',
    color: 'slate',
    createdAt: 'Nov 23'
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

export function getSeriesStats(
  series: JournalSeries,
  essays: JournalEssay[]
): { count: number; totalMin: number; avgProgress: number; audioCount: number } {
  const members = series.essayIds
    .map((id) => essays.find((e) => e.id === id))
    .filter((e): e is JournalEssay => Boolean(e))
  if (members.length === 0) {
    return { count: 0, totalMin: 0, avgProgress: 0, audioCount: 0 }
  }
  const totalMin = members.reduce((sum, e) => sum + e.readMin, 0)
  const avgProgress = Math.round(
    members.reduce((sum, e) => sum + e.progress, 0) / members.length
  )
  const audioCount = members.filter((e) => Boolean(e.audioMin)).length
  return { count: members.length, totalMin, avgProgress, audioCount }
}

export function filterEssays(
  essays: JournalEssay[],
  filter: IndexFilter,
  query: string,
  tag: string | null,
  length: LengthFilter = 'any',
  seriesId: string | null = null
): JournalEssay[] {
  const q = query.trim().toLowerCase()
  return essays.filter((e) => {
    if (filter === 'Saved' && !e.saved) return false
    if (filter !== 'all' && filter !== 'Saved' && e.category !== filter) return false
    if (tag && !e.tags.includes(tag)) return false
    if (seriesId && e.seriesId !== seriesId) return false
    if (length === 'short' && e.readMin > 5) return false
    if (length === 'long' && e.readMin < 7) return false
    if (length === 'audio' && !e.audioMin) return false
    if (q) {
      const hay = `${e.title} ${e.subtitle} ${e.category} ${e.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function formatHighlightsMarkdown(
  highlights: SavedHighlight[],
  essays: JournalEssay[]
): string {
  if (highlights.length === 0) return '# Journal Highlights\n\nNo saved highlights yet.'
  const lines: string[] = ['# Journal Highlights', '']
  for (const h of highlights) {
    const essay = essays.find((e) => e.id === h.essayId)
    const heading = essay ? `${essay.title} (${essay.issue})` : 'Journal Essay'
    lines.push(`## ${heading}`)
    lines.push(`> ${h.excerpt}`)
    if (h.note) lines.push(`Note: ${h.note}`)
    lines.push(`Tag: ${h.color} · Saved ${h.createdAt}`)
    lines.push('')
  }
  return lines.join('\n')
}

export function serializeInitialData(): string {
  const payload: JournalInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    authors: AUTHORS,
    series: INITIAL_SERIES,
    essays: INITIAL_ESSAYS,
    initialHighlights: INITIAL_HIGHLIGHTS
  }
  return JSON.stringify(payload)
}
