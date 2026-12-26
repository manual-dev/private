import * as documentCss from './Document/style.css'
import * as css from './style.css'
export type WikiStatus = 'verified' | 'stale' | 'draft'
export type WikiViewMode = 'home' | 'read' | 'edit' | 'diff' | 'graph'
export type WikiTemplateId = 'blank' | 'guide' | 'rfc' | 'runbook'

export interface WikiMember {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus?: boolean
}

export interface WikiRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

export interface WikiPage {
  id: string
  title: string
  folder: string
  authorId: string
  status: WikiStatus
  pinned: boolean
  banner: string
  updatedAt: string
  isCustom?: boolean
  body: string
  revisions: WikiRevision[]
}

export interface WikiHeading {
  id: string
  level: 2 | 3
  text: string
}

export interface WikiBacklink {
  pageId: string
  title: string
  folder: string
  snippet: string
}

export interface WikiMention {
  pageId: string
  title: string
  folder: string
  snippet: string
}

export interface WikiDiffRow {
  kind: 'add' | 'del' | 'ctx'
  a: number | ''
  b: number | ''
  txt: string
}

export interface WikiDiffResult {
  rows: WikiDiffRow[]
  added: number
  removed: number
}

export interface WikiGraphNode {
  id: string
  title: string
  folder: string
  status: WikiStatus
  degree: number
  orphan: boolean
  x: number
  y: number
}

export interface WikiGraphEdge {
  source: string
  target: string
}

export interface WikiSearchHit {
  pageId: string
  title: string
  folder: string
  status: WikiStatus
  matchKind: 'title' | 'heading' | 'body'
  snippet: string
}

export interface WikiInitialPayload {
  currentUserId: string
  folders: string[]
  members: Record<string, WikiMember>
  pages: WikiPage[]
}

export const CURRENT_USER_ID = 'nina'

export const FOLDERS: string[] = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

export const MEMBERS: Record<string, WikiMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    bio: 'Low-fatigue reading systems, color polarity, and calm tokens.',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Staff Engineer',
    bio: 'Local-first storage, browser compositors, and fast interfaces.',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Color & Motion',
    bio: 'Optical typography, theme audits, and daylight legibility.',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    illus: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    bio: 'Accessibility, event checklists, and community governance.',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160'
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Editor',
    bio: 'Curating handbooks, listening rooms, and community guides.',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200'
  }
}

export const PAGE_TEMPLATES: Record<
  WikiTemplateId,
  { label: string; body: string }
> = {
  blank: {
    label: 'Blank page',
    body: 'Start writing here. Link related docs with `[[Page Title]]`.\n\n## Overview\n\n'
  },
  guide: {
    label: 'How-to guide',
    body: '> [!TIP]\n> Summarize what a reader will finish in one sentence.\n\n## Prerequisites\n\n- List anything needed before starting\n\n## Steps\n\n- [ ] First concrete step\n- [ ] Second concrete step\n- [ ] Verify the result\n\n## Related docs\n\nSee [[Welcome to Tempo Handbook]].'
  },
  rfc: {
    label: 'Decision / Proposal',
    body: '> [!NOTE]\n> Status: Draft · Owner: @nalvarez\n\n## Context\n\nWhat problem are we trying to solve?\n\n## Proposal\n\nDescribe the recommended approach clearly.\n\n## Alternatives considered\n\n| Option | Pros | Trade-offs |\n| --- | --- | --- |\n| Option A | Simple | Limited flexibility |\n| Option B | Scalable | More moving parts |\n\n## Decision\n\nRecord the final call and link affected docs.'
  },
  runbook: {
    label: 'Checklist / Runbook',
    body: '> [!WARNING]\n> Confirm each step in order before closing out.\n\n## Preparation\n\n- [ ] Confirm owner and backup contact\n- [ ] Verify permissions and links\n\n## Execution\n\n- [ ] Step one\n- [ ] Step two\n\n## Follow-up\n\nDocument what changed and link back to [[Welcome to Tempo Handbook]].'
  }
}

export const SEED_PAGES: WikiPage[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tempo Handbook',
    folder: 'Start Here',
    authorId: 'nina',
    status: 'verified',
    pinned: true,
    banner:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-18',
    body: `> [!TIP]
> Everything here is editable directly in the browser, connected with \`[[double brackets]]\`, and exportable as plain Markdown or a portable JSON backup.

Tempo is built around **calm, user-owned tools**. Forum answers scroll away and chat moves fast, so evergreen decisions, guides, and standards live here.

## Quick start checklist

- [x] Read [[Privacy & Compact Cards]] before inviting guests
- [ ] Review [[Theme & Contrast Standards]] when adding a color preset
- [ ] Bookmark [[Local-First Storage Spec]] for backup format details
- [ ] Open the **Graph** view to spot isolated or unlinked docs

## How this wiki is organized

| Space | Purpose | Review cycle |
| --- | --- | --- |
| Start Here | Onboarding and writing habits | Quarterly |
| Community Norms | Privacy, opt-out directory, care | Every 90 days |
| Design System | Tokens, spacing, surface craft | Per release |
| Engineering | Storage schemas & performance | Per milestone |
| Events & Ops | Physical, virtual, and hybrid hosting | Before events |

## Core principles

1. **Zero dark patterns.** Never gate reading behind logins or streaks.
2. **Trustworthy dates.** Every doc records when someone last verified it. Outdated guides surface a calm warning instead of quietly misleading readers.
3. **Plain ownership.** See [[Zero-Noise Surface Policy]] for why clarity beats decorative effects.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-04',
        authorId: 'nina',
        note: 'Initial handbook index',
        body: 'Welcome to Tempo.\n\n## How this wiki is organized\n\nStart reading [[Privacy & Compact Cards]] and [[Theme & Contrast Standards]].'
      },
      {
        id: 'r2',
        date: '2026-12-18',
        authorId: 'nina',
        note: 'Added onboarding checklist and space review table',
        body: ''
      }
    ]
  },
  {
    id: 'privacy-cards',
    title: 'Privacy & Compact Cards',
    folder: 'Community Norms',
    authorId: 'claire',
    status: 'verified',
    pinned: true,
    banner: '',
    updatedAt: '2026-12-15',
    body: `> [!NOTE]
> Full-blown public profiles duplicate information, invite comparison, and feel invasive. Tempo replaces them with small, opt-out member cards.

## What a compact card includes

- Display name, handle, and community role
- Optional short one-line note written by the member
- City or timezone **only** if explicitly enabled
- Mutual events count when viewing an event guest list

## What we leave out

- Follower counts or "popular member" leaderboards
- Public contribution heatmaps or "last seen online" timestamps
- Aggregated cross-app post dossiers

When people join an event from [[Hosting Physical & Hybrid Events]], they can toggle **Show my card in attendee list** independently on every RSVP. Guests who opt out still count toward capacity as private attendees.

See also: [[Moderation & Conflict Care]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-10-20',
        authorId: 'claire',
        note: 'Drafted opt-out policy',
        body: 'Members may hide their card from directories at any time.\n\nNo public follower counts.'
      },
      {
        id: 'r2',
        date: '2026-12-15',
        authorId: 'claire',
        note: 'Clarified per-RSVP visibility and mutual events',
        body: ''
      }
    ]
  },
  {
    id: 'moderation-care',
    title: 'Moderation & Conflict Care',
    folder: 'Community Norms',
    authorId: 'claire',
    status: 'stale',
    pinned: false,
    banner: '',
    updatedAt: '2026-08-29',
    body: `> [!WARNING]
> This guide has not been re-verified since August 2026. Review escalation steps before the January townhall.

We favor quiet, restorative conversation over public call-outs. Most friction comes from missing context rather than malice.

## Response checklist

- [ ] Pause and read the full thread before stepping in
- [ ] Offer a private note first when the issue is tone or clarity
- [ ] Record durable policy clarifications back in [[Privacy & Compact Cards]]
- [ ] Rotate moderation stewardship every quarter to prevent burnout

## Unresolved edge cases

Anonymous Q&A during [[Hosting Physical & Hybrid Events]] protects shy attendees, so stewards should review flagged submissions without trying to de-anonymize them.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-08-29',
        authorId: 'claire',
        note: 'Initial moderation notes',
        body: ''
      }
    ]
  },
  {
    id: 'theme-contrast',
    title: 'Theme & Contrast Standards',
    folder: 'Design System',
    authorId: 'hana',
    status: 'verified',
    pinned: true,
    banner:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-17',
    body: `Every app ships **Espresso**, **OLED Black**, and **Pure White** as anchor baselines, plus curated editorial themes tuned for long reading.

## Contrast minimums

| Token pair | Minimum ratio | Target |
| --- | --- | --- |
| \`--ink\` on \`--panel-solid\` | 7.0 : 1 (AAA) | 14+ : 1 |
| \`--ink-2\` on \`--surface\` | 6.0 : 1 | 9+ : 1 |
| \`--ink-3\` on \`--panel-solid\` | 4.5 : 1 (AA) | 5.2+ : 1 |

## Code-well polarity

Never drop a dark \`#1e1e1e\` rectangle into a light paper theme. Bind \`--code-bg\`, \`--code-bar\`, and \`--code-ink\` straight inside every theme file:

\`\`\`css
:root {
  --code-bg: rgb(237, 236, 232);
  --code-bar: rgb(229, 227, 222);
  --code-ink: #121210;
}
\`\`\`

Pair this with [[Zero-Noise Surface Policy]] and [[Compositor & Scroll Performance]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-12',
        authorId: 'hana',
        note: 'Initial contrast table',
        body: 'Target 4.5:1 on body text.\n\nKeep code wells light in light themes.'
      },
      {
        id: 'r2',
        date: '2026-12-17',
        authorId: 'hana',
        note: 'Added AAA baseline and code token example',
        body: ''
      }
    ]
  },
  {
    id: 'zero-noise',
    title: 'Zero-Noise Surface Policy',
    folder: 'Design System',
    authorId: 'maya',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-14',
    body: `Decorative noise overlays and thick stacked borders mask weak hierarchy and waste laptop battery life.

## Three rules

1. **Continuous datum hairline.** Sidebars, stage topbars, and companion panes share one exact \`52px\` height.
2. **Pure tonal steps.** Separate outer tray (\`--bg\`), panels (\`--panel-bg\`), inset wells (\`--input-well\`), and surfaces (\`--surface\`) with luminance alone.
3. **Zero static grain.** Crisp typography beats synthetic paper texture on every display we tested.

> [!TIP]
> If a layout looks flat, shift luminance between \`--bg\` and \`--panel-bg\` by 3% before reaching for another shadow.

Related: [[Theme & Contrast Standards]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-14',
        authorId: 'maya',
        note: 'Published surface policy',
        body: ''
      }
    ]
  },
  {
    id: 'local-storage-spec',
    title: 'Local-First Storage Spec',
    folder: 'Engineering',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-16',
    body: `Preferences, checklists, drafts, and edits live locally in the browser so every click responds instantaneously.

## Export schema

Every Wiki backup downloads one readable JSON bundle:

\`\`\`json
{
  "schema": "wiki-vault-v2",
  "exportedAt": "2026-12-23T03:00:00Z",
  "pages": []
}
\`\`\`

## Guardrails

- [x] Wrap \`localStorage\` calls in \`try / catch\` for private browsing windows
- [x] Offer one-click JSON backup and Markdown download per page
- [ ] Add optional passphrase-encrypted import across devices

See [[Compositor & Scroll Performance]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-01',
        authorId: 'daniel',
        note: 'Drafted key naming conventions',
        body: 'Use versioned keys ending in `_v2`.'
      },
      {
        id: 'r2',
        date: '2026-12-16',
        authorId: 'daniel',
        note: 'Documented vault export JSON schema',
        body: ''
      }
    ]
  },
  {
    id: 'compositor-perf',
    title: 'Compositor & Scroll Performance',
    folder: 'Engineering',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-12',
    body: `Smooth scrolling comes from avoiding layout reflow during motion.

## Preferred patterns

- Animate sliding panels with \`translate3d()\` instead of changing \`left\` or \`width\`
- Reserve \`scrollbar-gutter: stable\` on scrollable columns so text never shifts sideways
- Throttle scroll-spy heading tracking through \`requestAnimationFrame\`

> [!NOTE]
> Even a subtle \`width\` transition over long prose columns forces every paragraph to re-wrap 60 times a second.

Pair with [[Zero-Noise Surface Policy]] and [[Local-First Storage Spec]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-12',
        authorId: 'daniel',
        note: 'Captured scroll-gutter and rAF rules',
        body: ''
      }
    ]
  },
  {
    id: 'hosting-events',
    title: 'Hosting Physical & Hybrid Events',
    folder: 'Events & Ops',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-19',
    body: `Great community salons respect everyone's time, bandwidth, and privacy.

## Pre-event checklist

- [x] Publish exact venue address, nearest transit stop, and accessibility tags
- [ ] Show venue local time alongside viewer timezone conversion
- [ ] Enable anonymous Q&A and opt-out attendee visibility per [[Privacy & Compact Cards]]
- [ ] Test pre-join room defaults (mic **OFF**, camera **OFF**)

## After the event

Write a short summary and link back to [[Welcome to Tempo Handbook]] or any policy update agreed in the room.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'nina',
        note: 'Unified hybrid pre-event checklist',
        body: ''
      }
    ]
  },
  {
    id: 'writing-docs',
    title: 'Writing Clear Documentation',
    folder: 'Start Here',
    authorId: 'maya',
    status: 'draft',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-19',
    body: `Write for a tired colleague arriving at midnight with one specific question.

## Practical habits

- Lead with the answer or checklist before background history
- Keep headings scannable so the right-hand Outline tells the whole story
- Connect related docs naturally with \`[[double brackets]]\` — try [[Theme & Contrast Standards]] or [[Local-First Storage Spec]]

When you mention another doc by exact title without brackets, open the **Links** tab to convert it in one click.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'maya',
        note: 'Initial style draft',
        body: ''
      }
    ]
  },
  {
    id: 'audio-licensing',
    title: 'Audio Licensing Notes',
    folder: 'Events & Ops',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-05',
    body: `All music streamed inside the audio dock uses verified Creative Commons recordings hosted on the Internet Archive.

## Current rotation

- *Forgive Me* — Eva & Manu
- *Forever Blue* — Fabrizio Paterlini & March Rosetta
- *Pop* — Pisu

Keep this page current whenever rotating tracks so attribution stays accurate and clear.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-05',
        authorId: 'nina',
        note: 'Documented Creative Commons rotation credits',
        body: ''
      }
    ]
  }
]

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const INLINE_CODE_RE = /`[^`]+`/g
const WORD_CHAR_RE = /[a-z0-9]/i
const HEADING_RE = /^(#{2,3})\s+(.+)$/
const TASK_RE = /^-\s+\[([ xX])\]\s+(.+)$/
const LIST_ITEM_RE = /^[-*]\s+(.+)$/
const ORDERED_ITEM_RE = /^\d+\.\s+(.+)$/
const CALLOUT_TAG_RE = /^\[!(NOTE|TIP|WARNING)\]\s*(.*)$/i
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_EDGE_RE = /^-+|-+$/g
const WORD_SPLIT_RE = /\s+/
const INLINE_TOKEN_RE =
  /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
const TABLE_SEP_RE = /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/
const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}
const ESCAPE_RE = /[&<>"']/g

export function escapeHtml(value: string): string {
  return value.replace(ESCAPE_RE, (ch) => ESCAPE_MAP[ch] ?? ch)
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(SLUG_NON_ALNUM_RE, '-')
      .replace(SLUG_EDGE_RE, '') || 'section'
  )
}

export function countWords(markdown: string): number {
  const cleaned = markdown
    .replace(CODE_BLOCK_RE, ' ')
    .replace(WIKI_LINK_RE, '$1')
    .trim()
  if (!cleaned) return 0
  return cleaned
    .split(WORD_SPLIT_RE)
    .filter((tok) => WORD_CHAR_RE.test(tok)).length
}

export function estimateReadMin(markdown: string): number {
  return Math.max(1, Math.ceil(countWords(markdown) / 220))
}

export function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export function extractExcerpt(
  markdown: string,
  maxLen = 132
): string {
  const lines = markdown
    .replace(CODE_BLOCK_RE, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith('#') &&
        !l.startsWith('|') &&
        !l.startsWith('> [!')
    )
  const first = (lines[0] ?? '')
    .replace(/^>\s*/, '')
    .replace(WIKI_LINK_RE, '$1')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .trim()
  if (first.length <= maxLen) return first
  const sliced = first.slice(0, maxLen - 1)
  const lastSpace = sliced.lastIndexOf(' ')
  const clean =
    lastSpace > maxLen * 0.55 ? sliced.slice(0, lastSpace) : sliced
  return `${clean.trimEnd()}…`
}

export function extractHeadings(markdown: string): WikiHeading[] {
  const out: WikiHeading[] = []
  const seen = new Map<string, number>()
  const stripped = markdown.replace(CODE_BLOCK_RE, '')
  for (const rawLine of stripped.split('\n')) {
    const m = HEADING_RE.exec(rawLine.trim())
    if (!m) continue
    const level = m[1].length === 3 ? 3 : 2
    const text = m[2].replace(WIKI_LINK_RE, '$1').trim()
    const base = slugify(text)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    out.push({
      id: count === 0 ? base : `${base}-${count}`,
      level,
      text
    })
  }
  return out
}

export function extractWikiLinks(markdown: string): string[] {
  const stripped = markdown
    .replace(CODE_BLOCK_RE, '')
    .replace(INLINE_CODE_RE, '')
  const out: string[] = []
  const seen = new Set<string>()
  WIKI_LINK_RE.lastIndex = 0
  let match = WIKI_LINK_RE.exec(stripped)
  while (match) {
    const raw = match[1].split('|')[0].trim()
    const key = raw.toLowerCase()
    if (raw && !seen.has(key)) {
      seen.add(key)
      out.push(raw)
    }
    match = WIKI_LINK_RE.exec(stripped)
  }
  return out
}

export function resolvePageByTitle(
  title: string,
  pages: WikiPage[]
): WikiPage | undefined {
  const lower = title.trim().toLowerCase()
  return pages.find(
    (p) => p.title.toLowerCase() === lower || p.id === lower
  )
}

export function findBacklinks(
  target: WikiPage,
  pages: WikiPage[]
): WikiBacklink[] {
  const targetTitle = target.title.toLowerCase()
  const out: WikiBacklink[] = []
  for (const page of pages) {
    if (page.id === target.id) continue
    const lines = page.body.split('\n')
    const hitLine = lines.find((line) => {
      const links = extractWikiLinks(line)
      return links.some((l) => l.toLowerCase() === targetTitle)
    })
    if (hitLine) {
      out.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        snippet: hitLine
          .replace(/^[-*>\s]+/, '')
          .replace(/^\[[ xX]\]\s+/, '')
          .replace(WIKI_LINK_RE, '$1')
          .trim()
      })
    }
  }
  return out
}

export function findBrokenLinks(
  page: WikiPage,
  pages: WikiPage[]
): string[] {
  return extractWikiLinks(page.body).filter(
    (label) => !resolvePageByTitle(label, pages)
  )
}

export function findUnlinkedMentions(
  target: WikiPage,
  pages: WikiPage[]
): WikiMention[] {
  const title = target.title
  if (title.length < 4) return []
  const lowerTitle = title.toLowerCase()
  const out: WikiMention[] = []

  for (const page of pages) {
    if (page.id === target.id) continue
    const stripped = page.body
      .replace(CODE_BLOCK_RE, '')
      .replace(INLINE_CODE_RE, '')
      .replace(WIKI_LINK_RE, '')
    const lines = stripped.split('\n')
    const hitLine = lines.find((line) =>
      line.toLowerCase().includes(lowerTitle)
    )
    if (hitLine) {
      out.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        snippet: hitLine.trim().slice(0, 140)
      })
    }
  }
  return out
}

export function findOrphanPages(pages: WikiPage[]): WikiPage[] {
  return pages.filter((page) => {
    const incoming = findBacklinks(page, pages).length
    const outgoing = extractWikiLinks(page.body).filter((l) =>
      resolvePageByTitle(l, pages)
    ).length
    return incoming === 0 && outgoing === 0
  })
}

function renderInlineHtml(
  text: string,
  pages: WikiPage[],
  linkTarget: 'button' | 'plain'
): string {
  const parts = text.split(INLINE_TOKEN_RE)
  return parts
    .map((part) => {
      if (part.startsWith('[[') && part.endsWith(']]')) {
        const inner = part.slice(2, -2)
        const [rawTitle, rawAlias] = inner.split('|')
        const targetTitle = rawTitle.trim()
        const display = (rawAlias ?? rawTitle).trim()
        if (linkTarget === 'plain') {
          return escapeHtml(display)
        }
        const match = resolvePageByTitle(targetTitle, pages)
        if (match) {
          return `<button type='button' class='${documentCss.link}' data-open-page='${escapeHtml(match.id)}'>${escapeHtml(display)}</button>`
        }
        return `<button type='button' class='${documentCss.link} ${documentCss.missing}' data-create-missing='${escapeHtml(targetTitle)}' title='Create "${escapeHtml(targetTitle)}"'>${escapeHtml(display)}</button>`
      }
      if (
        part.startsWith('`') &&
        part.endsWith('`') &&
        part.length > 2
      ) {
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`
      }
      if (
        part.startsWith('**') &&
        part.endsWith('**') &&
        part.length > 4
      ) {
        return `<strong>${escapeHtml(part.slice(2, -2))}</strong>`
      }
      if (
        part.startsWith('*') &&
        part.endsWith('*') &&
        part.length > 2
      ) {
        return `<em>${escapeHtml(part.slice(1, -1))}</em>`
      }
      return escapeHtml(part)
    })
    .join('')
}

function parseTableCells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
}

export function renderMarkdownHtml(
  markdown: string,
  pages: WikiPage[]
): string {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n')
  const html: string[] = []
  const headingSeen = new Map<string, number>()
  let taskIndex = 0
  let codeIndex = 0
  let i = 0

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'text'
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1
      const id = `c-${codeIndex}`
      codeIndex += 1
      html.push(
        `<div class='${documentCss.code}'><div class='${documentCss.codeHead}'><span>${escapeHtml(lang)}</span><button type='button' class='${documentCss.codeCopy}' data-copy-code='${id}'>Copy</button></div><pre><code id='wk-code-${id}'>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`
      )
      continue
    }

    const heading = HEADING_RE.exec(trimmed)
    if (heading) {
      const level = heading[1].length === 3 ? 3 : 2
      const rawText = heading[2].trim()
      const plainText = rawText.replace(WIKI_LINK_RE, '$1')
      const base = slugify(plainText)
      const count = headingSeen.get(base) ?? 0
      headingSeen.set(base, count + 1)
      const id = count === 0 ? base : `${base}-${count}`
      html.push(
        `<h${level} id='sec-${escapeHtml(id)}'>${renderInlineHtml(rawText, pages, 'button')}</h${level}>`
      )
      i += 1
      continue
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      const firstMatch = CALLOUT_TAG_RE.exec(quoteLines[0] ?? '')
      if (firstMatch) {
        const kind = firstMatch[1].toLowerCase()
        const label =
          kind === 'tip'
            ? 'Tip'
            : kind === 'warning'
              ? 'Warning'
              : 'Note'
        const rest = [firstMatch[2], ...quoteLines.slice(1)]
          .map((l) => l.trim())
          .filter(Boolean)
          .join(' ')
        html.push(
          `<div class='${documentCss.callout} ${kind === 'warning' ? documentCss.warning : kind === 'tip' ? documentCss.tip : ''}'><strong>${label}</strong><p>${renderInlineHtml(rest, pages, 'button')}</p></div>`
        )
      } else {
        html.push(
          `<blockquote><p>${renderInlineHtml(quoteLines.join(' '), pages, 'button')}</p></blockquote>`
        )
      }
      continue
    }

    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      TABLE_SEP_RE.test(lines[i + 1].trim())
    ) {
      const headers = parseTableCells(trimmed)
      i += 2
      const rows: string[][] = []
      while (
        i < lines.length &&
        lines[i].trim().includes('|') &&
        lines[i].trim() !== ''
      ) {
        rows.push(parseTableCells(lines[i]))
        i += 1
      }
      const thHtml = headers
        .map(
          (h) => `<th>${renderInlineHtml(h, pages, 'button')}</th>`
        )
        .join('')
      const trHtml = rows
        .map(
          (r) =>
            `<tr>${r.map((c) => `<td>${renderInlineHtml(c, pages, 'button')}</td>`).join('')}</tr>`
        )
        .join('')
      html.push(
        `<div class='${documentCss.tableWrap}'><table><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`
      )
      continue
    }

    if (TASK_RE.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length) {
        const tm = TASK_RE.exec(lines[i].trim())
        if (!tm) break
        const checked = tm[1].toLowerCase() === 'x'
        const idx = taskIndex
        taskIndex += 1
        items.push(
          `<li class='${documentCss.task}${checked ? ` ${documentCss.done}` : ''}'><label><input type='checkbox' data-toggle-task='${idx}'${checked ? ' checked' : ''} /><span>${renderInlineHtml(tm[2], pages, 'button')}</span></label></li>`
        )
        i += 1
      }
      html.push(`<ul class='${documentCss.taskList}'>${items.join('')}</ul>`)
      continue
    }

    if (LIST_ITEM_RE.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length) {
        const lm = LIST_ITEM_RE.exec(lines[i].trim())
        if (!lm || TASK_RE.test(lines[i].trim())) break
        items.push(
          `<li>${renderInlineHtml(lm[1], pages, 'button')}</li>`
        )
        i += 1
      }
      html.push(`<ul>${items.join('')}</ul>`)
      continue
    }

    if (ORDERED_ITEM_RE.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length) {
        const om = ORDERED_ITEM_RE.exec(lines[i].trim())
        if (!om) break
        items.push(
          `<li>${renderInlineHtml(om[1], pages, 'button')}</li>`
        )
        i += 1
      }
      html.push(`<ol>${items.join('')}</ol>`)
      continue
    }

    const paraLines: string[] = []
    while (i < lines.length) {
      const next = lines[i].trim()
      if (
        !next ||
        next.startsWith('```') ||
        next.startsWith('>') ||
        HEADING_RE.test(next) ||
        LIST_ITEM_RE.test(next) ||
        ORDERED_ITEM_RE.test(next) ||
        TASK_RE.test(next)
      ) {
        break
      }
      paraLines.push(next)
      i += 1
    }
    html.push(
      `<p>${renderInlineHtml(paraLines.join(' '), pages, 'button')}</p>`
    )
  }

  return html.join('\n')
}

export function toggleTaskInMarkdown(
  markdown: string,
  targetTaskIndex: number
): string {
  let seen = 0
  let inCode = false
  return markdown
    .split('\n')
    .map((line) => {
      if (line.trim().startsWith('```')) {
        inCode = !inCode
        return line
      }
      if (inCode) return line
      const m = /^(\s*-\s+\[)([ xX])(\]\s+.*)$/.exec(line)
      if (!m) return line
      if (seen === targetTaskIndex) {
        seen += 1
        const nextMark = m[2].toLowerCase() === 'x' ? ' ' : 'x'
        return `${m[1]}${nextMark}${m[3]}`
      }
      seen += 1
      return line
    })
    .join('\n')
}

export function computeLineDiff(
  fromText: string,
  toText: string
): WikiDiffResult {
  const a = fromText.replaceAll('\r\n', '\n').split('\n')
  const b = toText.replaceAll('\r\n', '\n').split('\n')
  const n = a.length
  const m = b.length

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array<number>(m + 1).fill(0)
  )
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const rows: WikiDiffRow[] = []
  let i = 0
  let j = 0
  let lineA = 1
  let lineB = 1
  let added = 0
  let removed = 0

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ kind: 'ctx', a: lineA, b: lineB, txt: a[i] })
      i += 1
      j += 1
      lineA += 1
      lineB += 1
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ kind: 'del', a: lineA, b: '', txt: a[i] })
      i += 1
      lineA += 1
      removed += 1
    } else {
      rows.push({ kind: 'add', a: '', b: lineB, txt: b[j] })
      j += 1
      lineB += 1
      added += 1
    }
  }
  while (i < n) {
    rows.push({ kind: 'del', a: lineA, b: '', txt: a[i] })
    i += 1
    lineA += 1
    removed += 1
  }
  while (j < m) {
    rows.push({ kind: 'add', a: '', b: lineB, txt: b[j] })
    j += 1
    lineB += 1
    added += 1
  }

  return { rows, added, removed }
}

export function computeGraphLayout(
  pages: WikiPage[],
  focusPageId: string | null = null,
  scope: 'global' | 'local' = 'global',
  width = 820,
  height = 520
): { nodes: WikiGraphNode[]; edges: WikiGraphEdge[] } {
  const edgeSet = new Set<string>()
  const allEdges: WikiGraphEdge[] = []

  for (const page of pages) {
    for (const label of extractWikiLinks(page.body)) {
      const target = resolvePageByTitle(label, pages)
      if (!target || target.id === page.id) continue
      const key =
        page.id < target.id
          ? `${page.id}::${target.id}`
          : `${target.id}::${page.id}`
      if (!edgeSet.has(key)) {
        edgeSet.add(key)
        allEdges.push({ source: page.id, target: target.id })
      }
    }
  }

  let visibleIds = new Set(pages.map((p) => p.id))
  if (scope === 'local' && focusPageId) {
    visibleIds = new Set([focusPageId])
    for (const e of allEdges) {
      if (e.source === focusPageId) visibleIds.add(e.target)
      if (e.target === focusPageId) visibleIds.add(e.source)
    }
  }

  const edges = allEdges.filter(
    (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
  )
  const degreeMap = new Map<string, number>()
  for (const e of allEdges) {
    degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1)
    degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1)
  }

  const visiblePages = pages.filter((p) => visibleIds.has(p.id))
  const cx = width / 2
  const cy = height / 2
  const rx = width * 0.37
  const ry = height * 0.38

  let centerId: string | null = scope === 'local' ? focusPageId : null
  if (!centerId && visiblePages.length > 2) {
    let bestDegree = 0
    for (const p of visiblePages) {
      const d = degreeMap.get(p.id) ?? 0
      if (d > bestDegree) {
        bestDegree = d
        centerId = p.id
      }
    }
    if (bestDegree < 4) centerId = null
  }

  const ringPages = centerId
    ? visiblePages.filter((p) => p.id !== centerId)
    : visiblePages

  const nodes: WikiGraphNode[] = visiblePages.map((p) => {
    const degree = degreeMap.get(p.id) ?? 0
    if (p.id === centerId) {
      return {
        id: p.id,
        title: p.title,
        folder: p.folder,
        status: p.status,
        degree,
        orphan: degree === 0,
        x: cx,
        y: cy
      }
    }
    const posIdx = ringPages.findIndex((x) => x.id === p.id)
    const count = Math.max(1, ringPages.length)
    const angle =
      (Math.PI * 2 * Math.max(0, posIdx)) / count - Math.PI / 2
    return {
      id: p.id,
      title: p.title,
      folder: p.folder,
      status: p.status,
      degree,
      orphan: degree === 0,
      x: Math.round(cx + Math.cos(angle) * rx),
      y: Math.round(cy + Math.sin(angle) * ry)
    }
  })

  return { nodes, edges }
}

export function searchVault(
  pages: WikiPage[],
  query: string
): WikiSearchHit[] {
  const q = query.trim().toLowerCase()
  if (!q) {
    return pages.slice(0, 8).map((p) => ({
      pageId: p.id,
      title: p.title,
      folder: p.folder,
      status: p.status,
      matchKind: 'title',
      snippet: extractExcerpt(p.body, 88)
    }))
  }

  const hits: WikiSearchHit[] = []
  for (const page of pages) {
    if (
      page.title.toLowerCase().includes(q) ||
      page.folder.toLowerCase().includes(q)
    ) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'title',
        snippet: extractExcerpt(page.body, 96)
      })
      continue
    }
    const heading = extractHeadings(page.body).find((h) =>
      h.text.toLowerCase().includes(q)
    )
    if (heading) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'heading',
        snippet: `Section: ${heading.text}`
      })
      continue
    }
    const bodyLine = page.body
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.toLowerCase().includes(q))
    if (bodyLine) {
      hits.push({
        pageId: page.id,
        title: page.title,
        folder: page.folder,
        status: page.status,
        matchKind: 'body',
        snippet: bodyLine
          .replace(/^[-*>\s]+/, '')
          .replace(WIKI_LINK_RE, '$1')
          .slice(0, 110)
      })
    }
  }
  const rank: Record<'title' | 'heading' | 'body', number> = {
    title: 0,
    heading: 1,
    body: 2
  }
  return hits.sort((a, b) => rank[a.matchKind] - rank[b.matchKind])
}

export function getHealthStats(pages: WikiPage[]): {
  total: number
  verified: number
  stale: number
  draft: number
  orphans: number
} {
  return {
    total: pages.length,
    verified: pages.filter((p) => p.status === 'verified').length,
    stale: pages.filter((p) => p.status === 'stale').length,
    draft: pages.filter((p) => p.status === 'draft').length,
    orphans: findOrphanPages(pages).length
  }
}

export function getAdjacentPages(
  pageId: string,
  pages: WikiPage[]
): { prev: WikiPage | null; next: WikiPage | null } {
  const ordered: WikiPage[] = []
  for (const folder of FOLDERS) {
    for (const page of pages) {
      if (page.folder === folder) ordered.push(page)
    }
  }
  for (const page of pages) {
    if (!FOLDERS.includes(page.folder)) ordered.push(page)
  }
  const idx = ordered.findIndex((p) => p.id === pageId)
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null
  }
}

export function getRevisionBody(
  page: WikiPage,
  revId: string
): string {
  const rev = page.revisions.find((r) => r.id === revId)
  if (!rev) return page.body
  return rev.body || page.body
}

export function serializeInitialData(): string {
  const payload: WikiInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    folders: FOLDERS,
    members: MEMBERS,
    pages: SEED_PAGES
  }
  return JSON.stringify(payload)
}
