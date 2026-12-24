import { Window } from '../Window/index.tsx'

export const route = '/journal'

interface Author {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  verified?: boolean
  illustrated?: boolean
}

interface EssayCard {
  id: string
  title: string
  summary: string
  category: 'Design' | 'Engineering' | 'Craft'
  authorId: string
  date: string
  readMin: number
  image: string
  alt: string
  tags: string[]
  progress: number
  saved?: boolean
}

const AUTHORS: Record<string, Author> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    verified: true
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    verified: true
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    verified: true,
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Frontend',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

const PHOTO_ROOM =
  'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84'
const PHOTO_ARCH =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82'
const PHOTO_DESK =
  'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82'
const PHOTO_NIGHT =
  'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82'
const PHOTO_LAKE =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82'

const ESSAYS: EssayCard[] = [
  {
    id: 'e-1',
    title: 'Designing dark reading surfaces that stay quiet for hours',
    summary:
      'Why lowering surface contrast, retiring static noise overlays, and choosing warm highlights cuts late-night reading fatigue dramatically.',
    category: 'Design',
    authorId: 'maya',
    date: 'Dec 20, 2026',
    readMin: 7,
    image: PHOTO_ROOM,
    alt: 'Warm sunlit living room with timber shadows',
    tags: ['color', 'reading', 'dark-mode'],
    progress: 38,
    saved: true
  },
  {
    id: 'e-2',
    title: 'Compositor-first layouts: why smooth sidebars avoid grid reflow',
    summary:
      'Replacing animated track sizes with transform glides and cached measurements so scrolling stays locked to 120Hz on integrated laptops.',
    category: 'Engineering',
    authorId: 'daniel',
    date: 'Dec 16, 2026',
    readMin: 6,
    image: PHOTO_DESK,
    alt: 'Minimalist laptop workspace setup near natural window light',
    tags: ['performance', 'css'],
    progress: 0,
    saved: true
  },
  {
    id: 'e-3',
    title: 'What alpine photography taught us about light theme contrast',
    summary:
      'Balanced mid-tones prevent glare on bright displays without turning your entire paper surface into flat beige.',
    category: 'Craft',
    authorId: 'claire',
    date: 'Dec 11, 2026',
    readMin: 5,
    image: PHOTO_LAKE,
    alt: 'Calm alpine lake reflecting sunlit mountain peaks',
    tags: ['color', 'accessibility'],
    progress: 100
  },
  {
    id: 'e-4',
    title: 'Neon restraint: letting tiny accents carry dark rooms',
    summary:
      'Notes from Tokyo street photography on framing deep shadow pools so luminous signals read in a single glance.',
    category: 'Design',
    authorId: 'hana',
    date: 'Dec 04, 2026',
    readMin: 8,
    image: PHOTO_NIGHT,
    alt: 'Rainy night street in Tokyo lit by glowing neon signage',
    tags: ['color', 'dark-mode'],
    progress: 22
  },
  {
    id: 'e-5',
    title: 'Matching code-well polarity inside print-inspired interfaces',
    summary:
      'Why hardcoded black bricks punch holes right through light essays—and how light tonal syntax wells fix rhythm immediately.',
    category: 'Engineering',
    authorId: 'tomas',
    date: 'Nov 28, 2026',
    readMin: 4,
    image: PHOTO_ARCH,
    alt: 'Minimalist concrete and glass architectural residence',
    tags: ['css', 'reading'],
    progress: 0
  }
]

const ESSAY_CODE = `:root {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --ink: #f4efe8;
  --ink-2: #c9bbac;
  --accent: #e59c4c;
}

.essay-body {
  font-size: var(--reader-size, 16.5px);
  line-height: 1.78;
  max-width: var(--reader-width, 66ch);
}`

const INDEX_TAGS = [
  'color',
  'reading',
  'dark-mode',
  'css',
  'performance',
  'accessibility'
]

function VerifiedIcon() {
  return (
    <svg
      class='verified'
      width='13'
      height='13'
      viewBox='0 0 24 24'
      fill='currentColor'
      aria-label='Verified'
    >
      <path d='M12 2.2 14.8 4.4l3.5-.1 1 3.4 2.9 2-1.1 3.3 1.1 3.3-2.9 2-1 3.4-3.5-.1L12 23.8l-2.8-2.2-3.5.1-1-3.4-2.9-2L2.9 13 1.8 9.7l2.9-2 1-3.4 3.5.1L12 2.2Zm-1.1 13.1 5.4-5.4-1.4-1.4-4 4-1.7-1.7-1.4 1.4 3.1 3.1Z' />
    </svg>
  )
}

export function JournalView() {
  const lead = ESSAYS[0]
  const rest = ESSAYS.slice(1)

  return (
    <Window>
      <div
        class='journal'
        id='journal'
        data-view='index'
        data-layout='list'
        data-reader-font='sans'
        data-reader-size='md'
        data-reader-width='normal'
        data-zen='false'
      >
        <section class='main-stage' aria-label='Journal essays'>
          <div class='stage-view' id='jn-view-index'>
            <header class='stage-bar'>
              <div class='sb-left'>
                <div
                  class='filter-tabs'
                  id='jn-index-tabs'
                  role='tablist'
                  aria-label='Filter essays'
                >
                  <span class='tab-glider' id='jn-tab-glider' aria-hidden='true' />
                  <button
                    type='button'
                    class='ft-btn'
                    data-index-filter='all'
                    data-active='true'
                  >
                    All
                  </button>
                  <button
                    type='button'
                    class='ft-btn'
                    data-index-filter='Design'
                  >
                    Design
                  </button>
                  <button
                    type='button'
                    class='ft-btn'
                    data-index-filter='Engineering'
                  >
                    Engineering
                  </button>
                  <button
                    type='button'
                    class='ft-btn'
                    data-index-filter='saved'
                  >
                    Saved
                  </button>
                </div>
              </div>

              <div class='sb-right'>
                <button
                  type='button'
                  class='draft-btn'
                  data-action='new-draft'
                  title='New draft (N)'
                  aria-label='New essay draft'
                >
                  <svg
                    width='13'
                    height='13'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='2.1'
                    stroke-linecap='round'
                    aria-hidden='true'
                  >
                    <path d='M12 5v14M5 12h14' />
                  </svg>
                  <span>New draft</span>
                </button>

                <div class='layout-toggle' role='group' aria-label='View density'>
                  <button
                    type='button'
                    class='lt-icon'
                    data-set-layout='list'
                    data-active='true'
                    title='List view'
                    aria-label='List view'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='2'
                      stroke-linecap='round'
                      aria-hidden='true'
                    >
                      <path d='M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' />
                    </svg>
                  </button>
                  <button
                    type='button'
                    class='lt-icon'
                    data-set-layout='grid'
                    title='Grid view'
                    aria-label='Grid view'
                  >
                    <svg
                      width='14'
                      height='14'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      stroke-width='2'
                      stroke-linecap='round'
                      stroke-linejoin='round'
                      aria-hidden='true'
                    >
                      <rect x='3' y='3' width='7' height='7' rx='1.5' />
                      <rect x='14' y='3' width='7' height='7' rx='1.5' />
                      <rect x='3' y='14' width='7' height='7' rx='1.5' />
                      <rect x='14' y='14' width='7' height='7' rx='1.5' />
                    </svg>
                  </button>
                </div>

                <button
                  type='button'
                  class='sb-icon mobile-ctx-btn'
                  data-action='open-ctx'
                  aria-label='Open queue and topics'
                >
                  <svg
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    aria-hidden='true'
                  >
                    <circle cx='11' cy='11' r='7.5' />
                    <path d='m20.5 20.5-4.1-4.1' />
                  </svg>
                </button>
              </div>
            </header>

            <div class='stage-scroll' id='jn-index-scroll'>
              <div class='index-column'>
                <div class='index-intro'>
                  <div>
                    <h1>Journal</h1>
                    <p>
                      Unhurried essays on surface craft, readable systems, and
                      fast front-end engineering.
                    </p>
                  </div>
                  <span class='issue-meta' id='jn-essay-count-label'>
                    5 essays
                  </span>
                </div>

                <div
                  class='active-filter-bar'
                  id='jn-active-filter-bar'
                  hidden
                >
                  <span>
                    Showing <strong id='jn-active-filter-label'>#color</strong>
                  </span>
                  <button type='button' id='jn-clear-filter-btn'>
                    Clear
                  </button>
                </div>

                <article
                  class='featured-card'
                  id='jn-featured-card'
                  data-essay-id={lead.id}
                  data-category={lead.category}
                  data-tags={lead.tags.join(' ')}
                  data-saved={lead.saved ? 'true' : 'false'}
                >
                  <button
                    type='button'
                    class='fc-media'
                    data-open-essay={lead.id}
                  >
                    <img src={lead.image} alt={lead.alt} />
                  </button>
                  <div class='fc-body'>
                    <div class='fc-top'>
                      <span class='cat-pill'>{lead.category}</span>
                      <span class='fc-meta'>
                        {lead.date} · {lead.readMin} min read
                      </span>
                    </div>
                    <h2>
                      <button type='button' data-open-essay={lead.id}>
                        {lead.title}
                      </button>
                    </h2>
                    <p>{lead.summary}</p>
                    <div class='fc-foot'>
                      <div class='author-inline'>
                        <img
                          src={AUTHORS[lead.authorId].avatar}
                          alt=''
                          class='avatar xs'
                        />
                        <strong>{AUTHORS[lead.authorId].name}</strong>
                      </div>
                      <div class='fc-actions'>
                        <span class='prog-chip' data-progress-label={lead.id}>
                          38% read
                        </span>
                        <button
                          type='button'
                          class='save-icon'
                          data-action='save-essay'
                          data-essay-id={lead.id}
                          aria-pressed='true'
                          aria-label={`Save ${lead.title}`}
                        >
                          <svg
                            width='15'
                            height='15'
                            viewBox='0 0 24 24'
                            fill='currentColor'
                            stroke='currentColor'
                            stroke-width='1.75'
                            stroke-linecap='round'
                            stroke-linejoin='round'
                            aria-hidden='true'
                          >
                            <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div
                      class='mini-progress'
                      data-progress-wrap={lead.id}
                      aria-hidden='true'
                    >
                      <i
                        data-progress-bar={lead.id}
                        style={{ width: `${lead.progress}%` }}
                      />
                    </div>
                  </div>
                </article>

                <div class='essay-list' id='jn-essay-list'>
                  {rest.map((e) => {
                    const author = AUTHORS[e.authorId]
                    return (
                      <article
                        key={e.id}
                        class='essay-row'
                        data-essay-id={e.id}
                        data-category={e.category}
                        data-tags={e.tags.join(' ')}
                        data-saved={e.saved ? 'true' : 'false'}
                      >
                        <button
                          type='button'
                          class='er-thumb'
                          data-open-essay={e.id}
                        >
                          <img src={e.image} alt={e.alt} loading='lazy' />
                        </button>

                        <div class='er-body'>
                          <div class='er-top'>
                            <span class='cat-text'>{e.category}</span>
                            <span class='dot' aria-hidden='true'>
                              ·
                            </span>
                            <time>{e.date}</time>
                            <span class='dot' aria-hidden='true'>
                              ·
                            </span>
                            <span>{e.readMin} min</span>
                          </div>

                          <h3>
                            <button type='button' data-open-essay={e.id}>
                              {e.title}
                            </button>
                          </h3>

                          <p>{e.summary}</p>

                          <div class='er-foot'>
                            <div class='author-inline'>
                              <img
                                src={author.avatar}
                                alt=''
                                class={
                                  author.illustrated
                                    ? 'avatar xs is-illus'
                                    : 'avatar xs'
                                }
                              />
                              <span>{author.name}</span>
                            </div>

                            <div class='er-actions'>
                              <span
                                class='prog-chip'
                                data-progress-label={e.id}
                                hidden={e.progress === 0}
                              >
                                {e.progress === 100
                                  ? 'Finished'
                                  : `${e.progress}% read`}
                              </span>
                              <button
                                type='button'
                                class='save-icon'
                                data-action='save-essay'
                                data-essay-id={e.id}
                                aria-pressed={e.saved ? 'true' : 'false'}
                                aria-label={`Save ${e.title}`}
                              >
                                <svg
                                  width='15'
                                  height='15'
                                  viewBox='0 0 24 24'
                                  fill={e.saved ? 'currentColor' : 'none'}
                                  stroke='currentColor'
                                  stroke-width='1.75'
                                  stroke-linecap='round'
                                  stroke-linejoin='round'
                                  aria-hidden='true'
                                >
                                  <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                                </svg>
                              </button>
                            </div>
                          </div>

                          <div
                            class='mini-progress'
                            data-progress-wrap={e.id}
                            aria-hidden='true'
                            hidden={e.progress === 0}
                          >
                            <i
                              data-progress-bar={e.id}
                              style={{ width: `${e.progress}%` }}
                            />
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>

                <p class='index-empty' id='jn-index-empty' hidden>
                  No essays match that filter.
                </p>
              </div>
            </div>
          </div>

          <div class='stage-view' id='jn-view-article' hidden>
            <header
              class='stage-bar article-bar'
              id='jn-article-bar'
              data-scrolled='false'
            >
              <div class='sb-left'>
                <button
                  type='button'
                  class='back-btn'
                  data-action='go-index'
                >
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='2'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='m15 18-6-6 6-6' />
                  </svg>
                  <span>Essays</span>
                </button>

                <div class='ab-title-stack'>
                  <span class='ab-cat' id='jn-ab-cat'>
                    Design
                  </span>
                  <span class='ab-live-title' id='jn-ab-live-title'>
                    {lead.title}
                  </span>
                </div>
              </div>

              <div class='sb-right'>
                <button
                  type='button'
                  class='aa-btn'
                  id='jn-type-trigger'
                  aria-expanded='false'
                  aria-controls='jn-type-popover'
                  title='Typography (A)'
                  aria-label='Reading typography'
                >
                  Aa
                </button>

                <button
                  type='button'
                  class='sb-icon'
                  id='jn-article-save-btn'
                  aria-pressed='true'
                  title='Save essay (B)'
                  aria-label='Save essay'
                >
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='currentColor'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' />
                  </svg>
                </button>

                <button
                  type='button'
                  class='sb-icon zen-desktop'
                  id='jn-zen-btn'
                  aria-pressed='false'
                  title='Focus mode (F)'
                  aria-label='Toggle focus mode'
                >
                  <svg
                    class='ic-expand'
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <rect x='3' y='3' width='18' height='18' rx='3' />
                    <path d='M15 3v18' />
                  </svg>
                  <svg
                    class='ic-collapse'
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <rect x='3' y='3' width='18' height='18' rx='3' />
                    <path d='M15 3v18M10 9l-3 3 3 3' />
                  </svg>
                </button>

                <button
                  type='button'
                  class='sb-icon'
                  id='jn-copy-article-link'
                  title='Copy link'
                  aria-label='Copy link'
                >
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    stroke-linejoin='round'
                    aria-hidden='true'
                  >
                    <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
                    <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
                  </svg>
                </button>

                <button
                  type='button'
                  class='sb-icon mobile-ctx-btn'
                  data-action='open-ctx'
                  aria-label='Outline and notes'
                >
                  <svg
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    stroke-width='1.8'
                    stroke-linecap='round'
                    aria-hidden='true'
                  >
                    <path d='M4 6h16M4 12h10M4 18h14' />
                  </svg>
                </button>
              </div>

              <div
                class='read-progress'
                id='jn-read-progress'
                aria-hidden='true'
              />
            </header>

            <div class='stage-scroll' id='jn-article-scroll'>
              <article class='reader-column' id='jn-reader-column'>
                <header class='essay-header' id='jn-essay-header'>
                  <div class='eh-top'>
                    <span class='cat-pill' id='jn-art-cat'>
                      Design
                    </span>
                    <span id='jn-art-date'>Dec 20, 2026</span>
                    <span aria-hidden='true'>·</span>
                    <span id='jn-art-read-time'>7 min read</span>
                  </div>

                  <h1 id='jn-art-title'>{lead.title}</h1>
                  <p class='art-lead' id='jn-art-summary'>
                    {lead.summary}
                  </p>

                  <div class='eh-author'>
                    <img
                      id='jn-art-avatar'
                      src={AUTHORS.maya.avatar}
                      alt={AUTHORS.maya.name}
                      class='avatar sm'
                    />
                    <div>
                      <span class='ea-name'>
                        <strong id='jn-art-author-name'>
                          {AUTHORS.maya.name}
                        </strong>
                        <VerifiedIcon />
                      </span>
                      <span class='ea-role' id='jn-art-author-role'>
                        {AUTHORS.maya.role}
                      </span>
                    </div>
                  </div>
                </header>

                <div class='resume-banner' id='jn-resume-banner' hidden>
                  <span id='jn-resume-text'>You left off at 38%.</span>
                  <div class='rb-actions'>
                    <button
                      type='button'
                      class='rb-jump'
                      id='jn-resume-jump-btn'
                    >
                      Resume
                    </button>
                    <button
                      type='button'
                      class='rb-dismiss'
                      id='jn-resume-dismiss-btn'
                      aria-label='Dismiss'
                    >
                      ×
                    </button>
                  </div>
                </div>

                <figure class='art-hero-fig'>
                  <button
                    type='button'
                    class='hero-img-btn'
                    id='jn-art-hero-btn'
                  >
                    <img id='jn-art-hero-img' src={lead.image} alt={lead.alt} />
                  </button>
                  <figcaption id='jn-art-hero-cap'>
                    Natural light over dark wood — deep quiet surfaces framed by
                    gentle pockets of warmth.
                  </figcaption>
                </figure>

                <details class='tldr-box' open>
                  <summary>
                    <span>Key takeaways</span>
                    <span class='sum-hint'>Toggle</span>
                  </summary>
                  <ul id='jn-art-tldr'>
                    <li>
                      Keep resting UI chrome strictly low-chroma so imagery and
                      writing lead.
                    </li>
                    <li>
                      Match code-well polarity to light themes rather than
                      dropping dark bricks on paper.
                    </li>
                    <li>
                      Respect reader control: size, typeface, measure, and saved
                      position persist locally.
                    </li>
                  </ul>
                </details>

                <div class='essay-body' id='jn-essay-body'>
                  <h2 id='jn-sec-1'>Why most dark apps quietly tire you out</h2>
                  <p class='hl-p' data-p-id='p1'>
                    Most dark interfaces optimize for the first five seconds of
                    a launch screenshot. Cool blue-slate backgrounds paired with
                    saturated cyan or violet highlights pop sharply in a
                    thumbnail, then steadily tax your eyes after forty minutes
                    of actual reading.
                    <button
                      type='button'
                      class='hl-btn'
                      data-action='highlight'
                      title='Save highlight'
                    >
                      Highlight
                    </button>
                  </p>
                  <p class='hl-p' data-p-id='p2'>
                    Softening pure black into deep espresso or calm midnight ink
                    — and shifting body text down from harsh white to warm
                    steamed milk — drops peak glare while keeping contrast
                    comfortably above AAA.
                    <button
                      type='button'
                      class='hl-btn'
                      data-action='highlight'
                      title='Save highlight'
                    >
                      Highlight
                    </button>
                  </p>

                  <blockquote class='pull-quote'>
                    “Calm software treats color like a dimmer switch on a
                    reading lamp, never like a billboard on a highway.”
                  </blockquote>

                  <h2 id='jn-sec-2'>Surface separation without visual noise</h2>
                  <p class='hl-p' data-p-id='p3'>
                    Adding synthetic grain, heavy drop shadows, or nested
                    translucent borders often tries to compensate for poor tonal
                    spacing. When your outer tray, sidebar, reading stage, and
                    elevated controls sit on deliberate value steps, the layout
                    holds together cleanly with zero decoration.
                    <a href='#jn-fn-1' class='fn-ref' data-fn='1'>
                      1
                    </a>
                    <button
                      type='button'
                      class='hl-btn'
                      data-action='highlight'
                      title='Save highlight'
                    >
                      Highlight
                    </button>
                  </p>

                  <div class='code-wrap'>
                    <div class='code-top'>
                      <span>surface-tokens.css</span>
                      <button type='button' class='copy-code-btn'>
                        Copy
                      </button>
                    </div>
                    <pre>
                      <code data-lang='css'>{ESSAY_CODE}</code>
                    </pre>
                  </div>

                  <h2 id='jn-sec-3'>Handing control back to the reader</h2>
                  <p class='hl-p' data-p-id='p4'>
                    A blog post isn’t a poster — readers have wildly different
                    monitors, lighting, and eyesight. Opening <code>Aa</code> at
                    the top lets anyone switch between crisp sans and editorial
                    serif, step text size cleanly, or widen the line measure
                    without breaking alignment.
                    <button
                      type='button'
                      class='hl-btn'
                      data-action='highlight'
                      title='Save highlight'
                    >
                      Highlight
                    </button>
                  </p>

                  <ol class='footnotes' id='jn-art-footnotes'>
                    <li id='jn-fn-1'>
                      Tested across glossy OLED laptops and matte 27-inch office
                      IPS panels at 40% and 75% brightness.
                    </li>
                  </ol>
                </div>

                <nav class='essay-pager' aria-label='Adjacent essays'>
                  <button
                    type='button'
                    class='ep-card'
                    id='jn-prev-essay-btn'
                  >
                    <span>← Previous</span>
                    <strong id='jn-prev-essay-title'>—</strong>
                  </button>
                  <button
                    type='button'
                    class='ep-card next'
                    id='jn-next-essay-btn'
                  >
                    <span>Next →</span>
                    <strong id='jn-next-essay-title'>—</strong>
                  </button>
                </nav>

                <section class='responses-section' id='jn-responses'>
                  <h3>
                    Responses <span id='jn-resp-count'>2</span>
                  </h3>
                  <div class='resp-composer'>
                    <img src={AUTHORS.nina.avatar} alt='' class='avatar xs' />
                    <input
                      id='jn-resp-input'
                      type='text'
                      placeholder='Leave a thoughtful note…'
                      aria-label='Write response'
                    />
                    <button type='button' id='jn-resp-send-btn'>
                      Post
                    </button>
                  </div>
                  <div class='resp-list' id='jn-resp-list'>
                    <div class='resp-row'>
                      <img
                        src={AUTHORS.daniel.avatar}
                        alt=''
                        class='avatar xs'
                      />
                      <div>
                        <div class='rr-head'>
                          <strong>Daniel Okafor</strong>
                          <time>2h ago</time>
                        </div>
                        <p>
                          Switching to pure tonal steps on Newsprint and Indigo
                          made both feel way calmer than the noisy builds.
                        </p>
                      </div>
                    </div>
                    <div class='resp-row'>
                      <img
                        src={AUTHORS.claire.avatar}
                        alt=''
                        class='avatar xs'
                      />
                      <div>
                        <div class='rr-head'>
                          <strong>Claire Moreau</strong>
                          <time>52m ago</time>
                        </div>
                        <p>
                          Love that the Index remembers my exact scroll spot
                          when hitting back.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </article>
            </div>
          </div>
        </section>

        <aside
          class='context-pane'
          id='jn-context-pane'
          aria-label='Reader companion'
        >
          <header class='ctx-head'>
            <div class='ctx-tabs' id='jn-ctx-index-tabs' role='tablist'>
              <button
                type='button'
                class='ctx-tab'
                data-idx-ctx='queue'
                data-active='true'
              >
                Queue
              </button>
              <button type='button' class='ctx-tab' data-idx-ctx='highlights'>
                Highlights
              </button>
            </div>
            <div
              class='ctx-tabs'
              id='jn-ctx-article-tabs'
              role='tablist'
              hidden
            >
              <button
                type='button'
                class='ctx-tab'
                data-art-ctx='outline'
                data-active='true'
              >
                Outline
              </button>
              <button type='button' class='ctx-tab' data-art-ctx='notes'>
                Notes
              </button>
            </div>
            <button
              type='button'
              class='close-ctx-btn'
              id='jn-close-ctx-btn'
              aria-label='Close panel'
            >
              ×
            </button>
          </header>

          <div class='ctx-view' id='jn-ctx-index-panel'>
            <div class='ctx-scroll'>
              <div class='ctx-search'>
                <svg
                  width='13'
                  height='13'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  stroke-width='1.9'
                  stroke-linecap='round'
                  aria-hidden='true'
                >
                  <circle cx='11' cy='11' r='7.5' />
                  <path d='m20.5 20.5-4.1-4.1' />
                </svg>
                <input
                  id='jn-index-search-input'
                  type='search'
                  placeholder='Search essays…'
                  aria-label='Search essays'
                />
              </div>

              <div class='ctx-subview' id='jn-sub-queue'>
                <section class='ctx-section'>
                  <div class='ctx-label-row'>
                    <span class='ctx-label'>Reading queue</span>
                    <span class='ctx-stat' id='jn-queue-total-time'>
                      11 min
                    </span>
                  </div>
                  <div class='queue-list' id='jn-queue-list' />
                </section>

                <section class='ctx-section'>
                  <span class='ctx-label'>Topics</span>
                  <div class='tag-cloud'>
                    {INDEX_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type='button'
                        class='tag-chip'
                        data-filter-tag={tag}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <div class='ctx-subview' id='jn-sub-highlights' hidden>
                <div class='notes-list' id='jn-global-notes-list' />
              </div>
            </div>
          </div>

          <div class='ctx-view' id='jn-ctx-article-panel' hidden>
            <div class='ctx-scroll'>
              <div class='ctx-subview' id='jn-sub-outline'>
                <div class='reading-eta'>
                  <span id='jn-eta-pct'>0% complete</span>
                  <strong id='jn-eta-min'>7 min left</strong>
                </div>
                <nav
                  class='toc-list'
                  id='jn-toc-list'
                  aria-label='Table of contents'
                />
              </div>

              <div class='ctx-subview' id='jn-sub-notes' hidden>
                <p class='notes-hint'>
                  Hover any paragraph and click <strong>Highlight</strong> to
                  save passages here.
                </p>
                <div class='notes-list' id='jn-article-notes-list' />
              </div>
            </div>
          </div>
        </aside>

        <div
          class='type-popover'
          id='jn-type-popover'
          hidden
          role='dialog'
          aria-label='Typography settings'
        >
          <div class='tp-head'>
            <strong>Typography</strong>
            <span class='tp-sub'>Reader view</span>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Typeface</span>
            <div class='seg-row'>
              <button
                type='button'
                class='seg-opt'
                data-set-font='sans'
                data-active='true'
              >
                Sans
              </button>
              <button
                type='button'
                class='seg-opt serif-preview'
                data-set-font='serif'
              >
                Serif
              </button>
            </div>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Text size</span>
            <div class='seg-row four'>
              <button type='button' class='seg-opt' data-set-size='sm'>
                S
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-size='md'
                data-active='true'
              >
                M
              </button>
              <button type='button' class='seg-opt' data-set-size='lg'>
                L
              </button>
              <button type='button' class='seg-opt' data-set-size='xl'>
                XL
              </button>
            </div>
          </div>

          <div class='tp-group'>
            <span class='tp-label'>Line width</span>
            <div class='seg-row three'>
              <button type='button' class='seg-opt' data-set-width='narrow'>
                Narrow
              </button>
              <button
                type='button'
                class='seg-opt'
                data-set-width='normal'
                data-active='true'
              >
                Normal
              </button>
              <button type='button' class='seg-opt' data-set-width='wide'>
                Wide
              </button>
            </div>
          </div>
        </div>

        <div
          class='modal-backdrop'
          id='jn-draft-modal'
          hidden
          role='dialog'
          aria-modal='true'
          aria-labelledby='jn-nd-heading'
        >
          <form class='nd-box' id='jn-draft-form'>
            <div class='nd-head'>
              <h3 id='jn-nd-heading'>New essay draft</h3>
              <button
                type='button'
                class='nd-close'
                data-action='close-draft'
                aria-label='Close'
              >
                ×
              </button>
            </div>
            <div class='nd-body'>
              <input
                id='jn-nd-title'
                type='text'
                placeholder='Essay headline…'
                required
              />
              <div class='nd-meta-row'>
                <select id='jn-nd-cat' aria-label='Category'>
                  <option value='Design'>Design</option>
                  <option value='Engineering'>Engineering</option>
                  <option value='Craft'>Craft</option>
                </select>
                <input
                  id='jn-nd-tags'
                  type='text'
                  placeholder='Tags (comma-separated)'
                />
              </div>
              <textarea
                id='jn-nd-body'
                rows={6}
                placeholder='Write paragraphs separated by blank lines…'
                required
              />
            </div>
            <div class='nd-foot'>
              <button
                type='button'
                class='nd-cancel'
                data-action='close-draft'
              >
                Cancel
              </button>
              <button type='submit' class='nd-submit'>
                Publish draft
              </button>
            </div>
          </form>
        </div>

        <div
          class='lightbox'
          id='jn-lightbox'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Image preview'
        >
          <button
            type='button'
            class='lb-close'
            id='jn-lb-close'
            aria-label='Close preview'
          >
            ×
          </button>
          <figure class='lb-fig'>
            <img id='jn-lb-img' src='' alt='' />
            <figcaption id='jn-lb-cap' />
          </figure>
        </div>

        <div class='drawer-scrim' id='jn-drawer-scrim' hidden />

        <div
          class='palette-backdrop'
          id='jn-palette'
          hidden
          role='dialog'
          aria-modal='true'
          aria-label='Command palette'
        >
          <div class='palette-box'>
            <div class='pal-input-row'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                stroke-width='1.85'
                stroke-linecap='round'
                aria-hidden='true'
              >
                <circle cx='11' cy='11' r='7.5' />
                <path d='m20.5 20.5-4.1-4.1' />
              </svg>
              <input
                id='jn-palette-input'
                type='text'
                placeholder='Jump to essay, font, or command…'
                aria-label='Command search'
              />
              <kbd>ESC</kbd>
            </div>
            <div class='pal-list' id='jn-palette-list' />
          </div>
        </div>
      </div>
    </Window>
  )
}

export default JournalView
