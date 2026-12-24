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

export const CURRENT_USER_ID = 'nina'

export const COVER_PRESETS: Array<{
  id: string
  label: string
  url: string
  alt: string
}> = [
  {
    id: 'timber',
    label: 'Warm studio',
    url: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    alt: 'Warm sunlit studio interior with timber shadows'
  },
  {
    id: 'desk',
    label: 'Daylight desk',
    url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimalist laptop workspace setup near natural window light'
  },
  {
    id: 'arch',
    label: 'Courtyard glass',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    alt: 'Minimalist concrete and glass architectural courtyard'
  },
  {
    id: 'alpine',
    label: 'Alpine lake',
    url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
    alt: 'Calm alpine lake reflecting sunlit mountain peaks'
  }
]

export const AUTHORS: Record<string, BlogAuthor> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Writing about surface contrast, dark and light theme calibration, and calm reading interfaces.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Browser rendering internals, compositor animations, and keeping interactive apps fast.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editor',
    bio: 'Shaping product stories, release posts, and photography across the community.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Type & Systems',
    bio: 'Typography rhythm, accessible contrast scales, and shared CSS token contracts.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend Engineer',
    bio: 'Theme architecture, syntax-well polarity, and testing UIs across 59 palettes.',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Product Lead',
    bio: 'Publishing product notes, community updates, and practical engineering write-ups.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const INITIAL_SERIES: BlogSeries[] = [
  {
    id: 'surface-craft',
    title: 'Surface Craft',
    description:
      'Dark rooms, light paper themes, and disciplined accent color.',
    postIds: ['b-1', 'b-4', 'b-3']
  },
  {
    id: 'fast-ui',
    title: 'Fast Interfaces',
    description:
      'Compositor motion, lightweight DOM updates, and zero-jank layouts.',
    postIds: ['b-2', 'b-6']
  },
  {
    id: 'practical-design',
    title: 'Practical Design',
    description:
      'Typography, code blocks, and stripping features nobody uses.',
    postIds: ['b-5', 'b-7']
  }
]

export const INITIAL_POSTS: BlogPost[] = [
  {
    id: 'b-1',
    slug: 'dark-reading-surfaces',
    title:
      'Designing dark reading surfaces that stay quiet for hours',
    excerpt:
      'Lowering surface contrast, dropping decorative grain overlays, and leaning on color-mix() hairlines cuts late-night eye fatigue right away.',
    category: 'Design',
    authorId: 'maya',
    date: 'Dec 20, 2026',
    publishedAt: 1766217600,
    readMin: 6,
    seriesId: 'surface-craft',
    seriesPart: 1,
    featured: true,
    image:
      'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
    imageCaption:
      'Afternoon timber light — the tonal reference behind Espresso.',
    alt: 'Warm sunlit studio interior with timber shadows',
    tags: ['themes', 'css', 'typography'],
    saved: true,
    likes: 64,
    blocks: [
      {
        id: 'b1-p1',
        type: 'p',
        text: 'Most dark modes fail the moment you sit down to read more than three paragraphs. Pure white text on pitch black creates a subtle halo that forces your eyes to keep adjusting across every line.'
      },
      {
        id: 'b1-h1',
        type: 'h2',
        text: 'Drop the card boxes, keep the hairline'
      },
      {
        id: 'b1-p2',
        type: 'p',
        text: 'When every post, tag, and sidebar row gets its own rounded box, half your visual bandwidth goes toward tracking containers instead of reading sentences. Single-pixel hairlines derived from the ink color keep the layout structured across both dark and paper-light themes.'
      },
      {
        id: 'b1-q1',
        type: 'quote',
        text: 'Good reading interfaces get out of the way of the sentence. The chrome should stay quiet while the writing carries the room.',
        cite: 'Design Review · Autumn 2026'
      },
      {
        id: 'b1-h2',
        type: 'h2',
        text: 'Four ink levels instead of ten'
      },
      {
        id: 'b1-p3',
        type: 'p',
        text: 'We trimmed background noise completely and standardized on four ink levels: crisp primary text for headlines, relaxed secondary copy for body prose, muted labels for dates and bylines, and faint hairlines calculated straight from --ink.'
      },
      {
        id: 'b1-c1',
        type: 'code',
        filename: 'espresso.css',
        lang: 'css',
        text: `:root {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --ink: #f4efe8;
  --ink-2: rgb(186, 181, 175);
  --line: color-mix(in srgb, var(--ink) 10%, transparent);
}`
      },
      {
        id: 'b1-callout',
        type: 'callout',
        title: 'Takeaway',
        text: 'Before adding another surface shade or shadow layer, try shifting body text one notch softer and replacing border boxes with bottom hairlines.'
      }
    ],
    comments: [
      {
        id: 'bc-1',
        authorId: 'claire',
        time: '2h ago',
        text: 'Switching to Newsreader on Broadsheet changed how long I stay on a post without skimming.',
        likes: 9
      },
      {
        id: 'bc-2',
        authorId: 'daniel',
        time: '48m ago',
        text: 'Removing the noise overlay also cut repaint time on older laptops right away.',
        likes: 5
      }
    ]
  },
  {
    id: 'b-2',
    slug: 'compositor-first-layouts',
    title:
      'Compositor-first layouts: why smooth sidebars avoid grid reflow',
    excerpt:
      'Swapping animated track widths for transform glides keeps scrolling and panel switches steady at 120Hz on integrated graphics.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Dec 18, 2026',
    publishedAt: 1766044800,
    readMin: 5,
    seriesId: 'fast-ui',
    seriesPart: 1,
    image:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'Testing 120Hz drawer motion on a matte daylight display.',
    alt: 'Minimalist laptop workspace setup near natural window light',
    tags: ['performance', 'css'],
    saved: true,
    likes: 41,
    blocks: [
      {
        id: 'b2-p1',
        type: 'p',
        text: 'Nothing makes a web app feel sluggish faster than a sidebar that stutters midway across the screen. Almost always, the root cause is animating width, margin, or grid-template-columns directly.'
      },
      {
        id: 'b2-h1',
        type: 'h2',
        text: 'Animate transform, not layout'
      },
      {
        id: 'b2-p2',
        type: 'p',
        text: 'Whenever you animate translate3d() or scaleX(), the browser updates a single compositor layer without invalidating text wrapping or sibling metrics inside the column.'
      },
      {
        id: 'b2-c1',
        type: 'code',
        filename: 'drawer.css',
        lang: 'css',
        text: `.sidebar-drawer {
  transform: translate3d(-100%, 0, 0);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.sidebar-drawer[data-open='true'] {
  transform: translate3d(0, 0, 0);
}`
      },
      {
        id: 'b2-ul',
        type: 'ul',
        items: [
          'Keep layout shifts to discrete state switches rather than frame-by-frame interpolation.',
          'Prefer CSS color-mix() hover states so themes switch with zero runtime style churn.',
          'Respect prefers-reduced-motion across every sliding panel and fade.'
        ]
      }
    ],
    comments: [
      {
        id: 'bc-21',
        authorId: 'tomas',
        time: 'Yesterday',
        text: 'Moved our poll bars over to scaleX too — instant difference when rapid-toggling options.',
        likes: 6
      }
    ]
  },
  {
    id: 'b-3',
    slug: 'light-theme-contrast',
    title:
      'What alpine photography taught us about light theme contrast',
    excerpt:
      'Subtle warm mid-tones cut glare on bright displays without flattening light paper themes into muddy beige.',
    category: 'Design',
    authorId: 'claire',
    date: 'Dec 11, 2026',
    publishedAt: 1765440000,
    readMin: 4,
    seriesId: 'surface-craft',
    seriesPart: 3,
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'High-altitude daylight balance across shadow and reflective water.',
    alt: 'Calm alpine lake reflecting sunlit mountain peaks',
    tags: ['themes', 'accessibility'],
    saved: false,
    likes: 33,
    blocks: [
      {
        id: 'b3-p1',
        type: 'p',
        text: 'Landscape photographers protect highlight detail so bright snow never clips into a flat white slab. Light UI themes benefit from the same restraint.'
      },
      {
        id: 'b3-h1',
        type: 'h2',
        text: 'Anchor the ink before warming the paper'
      },
      {
        id: 'b3-p2',
        type: 'p',
        text: 'Dropping background brightness by just three or four percent lets dark charcoal headlines feel printed instead of backlit, while a single crimson or cobalt accent reads clearly without shouting.'
      }
    ],
    comments: []
  },
  {
    id: 'b-4',
    slug: 'accent-restraint',
    title: 'Neon restraint: letting one accent carry dark themes',
    excerpt:
      'Framing deep neutral surfaces so interactive buttons, active tabs, and links register in a single calm glance.',
    category: 'Design',
    authorId: 'hana',
    date: 'Dec 04, 2026',
    publishedAt: 1764835200,
    readMin: 5,
    seriesId: 'surface-craft',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'Evening rain in Shinjuku — small saturated cues inside quiet shadows.',
    alt: 'Rainy night street in Tokyo lit by glowing neon signage',
    tags: ['themes', 'product'],
    saved: false,
    likes: 52,
    blocks: [
      {
        id: 'b4-p1',
        type: 'p',
        text: 'City signage stays readable at night precisely because the surrounding streets are dark and quiet. Accent tokens follow the exact same rule.'
      },
      {
        id: 'b4-h1',
        type: 'h2',
        text: 'One color for action, zero colors for decoration'
      },
      {
        id: 'b4-p2',
        type: 'p',
        text: 'When static category labels stop competing for color, every real button, active tab, and link stands out immediately without needing heavy borders or pills.'
      }
    ],
    comments: [
      {
        id: 'bc-41',
        authorId: 'maya',
        time: '3d ago',
        text: 'Dropping pill backgrounds around static tags cleaned up the whole feed overnight.',
        likes: 8
      }
    ]
  },
  {
    id: 'b-5',
    slug: 'code-well-polarity',
    title: 'Matching code block polarity inside light and dark blogs',
    excerpt:
      'Hardcoded black terminals punch jarring holes through light themes. Tonal recessed wells keep snippets legible on every palette.',
    category: 'Engineering',
    authorId: 'tomas',
    date: 'Nov 28, 2026',
    publishedAt: 1764230400,
    readMin: 4,
    seriesId: 'practical-design',
    seriesPart: 1,
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'Clean architectural surfaces without harsh contrast seams.',
    alt: 'Minimalist concrete and glass architectural residence',
    tags: ['css', 'engineering'],
    saved: false,
    likes: 29,
    blocks: [
      {
        id: 'b5-p1',
        type: 'p',
        text: 'Whenever a light blog drops a hardcoded #1e1e1e code block in the middle of an article, readers have to re-adapt to dark contrast twice per scroll. Binding code wells to --code-bg and --code-ink eliminates that jolt completely.'
      },
      {
        id: 'b5-c1',
        type: 'code',
        filename: 'code-well.css',
        lang: 'css',
        text: `.blog-code {
  background: var(--code-bg);
  color: var(--code-ink);
  border: 1px solid var(--line);
}`
      },
      {
        id: 'b5-p2',
        type: 'p',
        text: 'Adding a one-click copy button in the snippet header turns technical posts into something people actually keep open beside their editor.'
      }
    ],
    comments: []
  },
  {
    id: 'b-6',
    slug: 'line-measure-and-rhythm',
    title: 'Why line measure matters more than typeface choice',
    excerpt:
      'Capping article prose between 60 and 68 characters prevents lost lines and makes long technical posts easy to finish.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Nov 21, 2026',
    publishedAt: 1763625600,
    readMin: 5,
    seriesId: 'fast-ui',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'Print layouts settled on comfortable reading measure centuries before monitors.',
    alt: 'Open book pages illuminated by soft side light',
    tags: ['typography', 'accessibility'],
    saved: false,
    likes: 47,
    blocks: [
      {
        id: 'b6-p1',
        type: 'p',
        text: 'Ask ten developers why a docs page feels tiring and nine blame the font. Set that exact same font across a 1200px viewport and even great typography turns into horizontal neck exercise.'
      },
      {
        id: 'b6-h1',
        type: 'h2',
        text: 'Keep prose inside 66ch'
      },
      {
        id: 'b6-p2',
        type: 'p',
        text: 'Using max-width: 66ch lets the article column breathe gracefully on wide monitors while keeping every return jump effortless on the eyes.'
      },
      {
        id: 'b6-q1',
        type: 'quote',
        text: 'Line measure sets the tempo of a post. Every extra twelve characters slows comprehension before anyone notices why.'
      }
    ],
    comments: []
  },
  {
    id: 'b-7',
    slug: 'cutting-features-nobody-uses',
    title: 'Cutting clever features nobody actually asks for',
    excerpt:
      'Why we stripped reading percentages, margin-note gimmicks, and fake audio chrome to ship a faster, cleaner blog.',
    category: 'Product',
    authorId: 'nina',
    date: 'Nov 14, 2026',
    publishedAt: 1763020800,
    readMin: 4,
    seriesId: 'practical-design',
    seriesPart: 2,
    image:
      'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=82',
    imageCaption:
      'Clarity comes from knowing what to leave off the shelf.',
    alt: 'Warm library bookshelves receding into quiet depth',
    tags: ['product', 'typography'],
    saved: false,
    likes: 59,
    blocks: [
      {
        id: 'b7-p1',
        type: 'p',
        text: 'It is easy to keep piling hypothetical features onto a reading app — percentage counters, highlighter colors, fake audio bars. Most readers ignore all of them and just want clear posts, quick search, bookmarks, and real comments.'
      },
      {
        id: 'b7-h1',
        type: 'h2',
        text: 'Keep the core loop obvious'
      },
      {
        id: 'b7-ul',
        type: 'ul',
        items: [
          'Browse by category, tag, series, or author without fighting a cluttered toolbar.',
          'Read comfortably with real headings, code copy buttons, and clean section links.',
          'Discuss directly in comments, bookmark for later, or publish a new post in seconds.'
        ]
      },
      {
        id: 'b7-p2',
        type: 'p',
        text: 'Every feature we deleted made the layout calmer, faster to load, and far easier to maintain across themes.'
      }
    ],
    comments: [
      {
        id: 'bc-71',
        authorId: 'hana',
        time: '5d ago',
        text: 'Best simplification we made all quarter. Publishing a post feels effortless now.',
        likes: 11
      }
    ]
  }
]

const WORD_SPLIT_RE = /\s+/
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_TRIM_RE = /^-+|-+$/g

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(WORD_SPLIT_RE).filter(Boolean).length
}

export function estimateReadMin(text: string): number {
  const words = countWords(text)
  return Math.max(1, Math.ceil(words / 220))
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(SLUG_NON_ALNUM_RE, '-')
    .replace(SLUG_TRIM_RE, '')
  return cleaned || 'untitled-post'
}

export function getTagCounts(
  posts: BlogPost[]
): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1)
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function getSeriesStats(
  series: BlogSeries,
  posts: BlogPost[]
): { count: number; totalMin: number } {
  const members = series.postIds
    .map((id) => posts.find((p) => p.id === id))
    .filter((p): p is BlogPost => Boolean(p))
  const totalMin = members.reduce((sum, p) => sum + p.readMin, 0)
  return { count: members.length, totalMin }
}

export function filterPosts(
  posts: BlogPost[],
  filter: BlogFilter,
  query: string,
  tag: string | null = null,
  seriesId: string | null = null,
  authorId: string | null = null
): BlogPost[] {
  const q = query.trim().toLowerCase()
  return posts.filter((post) => {
    if (filter === 'Saved' && !post.saved) return false
    if (
      filter !== 'all' &&
      filter !== 'Saved' &&
      post.category !== filter
    ) {
      return false
    }
    if (tag && !post.tags.includes(tag)) return false
    if (seriesId && post.seriesId !== seriesId) return false
    if (authorId && post.authorId !== authorId) return false
    if (q) {
      const hay =
        `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function sortPosts(
  posts: BlogPost[],
  sort: BlogSort
): BlogPost[] {
  const copy = posts.slice()
  if (sort === 'popular') {
    return copy.sort(
      (a, b) => b.likes - a.likes || b.publishedAt - a.publishedAt
    )
  }
  if (sort === 'discussed') {
    return copy.sort(
      (a, b) =>
        b.comments.length - a.comments.length ||
        b.publishedAt - a.publishedAt
    )
  }
  return copy.sort((a, b) => b.publishedAt - a.publishedAt)
}

export function getRelatedPosts(
  post: BlogPost,
  posts: BlogPost[],
  limit = 3
): BlogPost[] {
  const tagSet = new Set(post.tags)
  return posts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => {
      let score = 0
      if (post.seriesId && candidate.seriesId === post.seriesId) {
        score += 4
      }
      if (candidate.category === post.category) {
        score += 2
      }
      for (const tag of candidate.tags) {
        if (tagSet.has(tag)) score += 2
      }
      return { candidate, score }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.candidate.publishedAt - a.candidate.publishedAt
    )
    .slice(0, limit)
    .map((entry) => entry.candidate)
}

export function getAdjacentPosts(
  postId: string,
  posts: BlogPost[]
): { prev: BlogPost | null; next: BlogPost | null } {
  const ordered = sortPosts(posts, 'latest')
  const index = ordered.findIndex((p) => p.id === postId)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? ordered[index - 1] : null,
    next: index < ordered.length - 1 ? ordered[index + 1] : null
  }
}

export function serializeInitialData(): string {
  const payload: BlogInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    authors: AUTHORS,
    series: INITIAL_SERIES,
    posts: INITIAL_POSTS
  }
  return JSON.stringify(payload)
}
