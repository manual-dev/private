import { describe, expect, test } from 'bun:test'
import * as documentCss from './Document/style.css'
import {
  computeGraphLayout,
  computeLineDiff,
  getAdjacentPages,
  getHealthStats,
  searchVault
} from './graphDiff.ts'
import {
  countWords,
  estimateReadMin,
  extractExcerpt,
  extractHeadings,
  extractWikiLinks,
  findBacklinks,
  findBrokenLinks,
  findOrphanPages,
  findUnlinkedMentions,
  renderMarkdownHtml,
  toggleTaskInMarkdown
} from './markdownUtils.ts'
import type { WikiPage } from './types.ts'

const FIXTURE_PAGES: WikiPage[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tempo Handbook',
    folder: 'Start Here',
    authorId: 'nina',
    status: 'verified',
    pinned: true,
    banner: '',
    updatedAt: '2026-12-18',
    body: 'Intro to [[Privacy & Compact Cards]] and [[Theme & Contrast Standards]].',
    revisions: [
      {
        id: 'r1',
        date: '2026-12-18',
        authorId: 'nina',
        note: 'Init',
        body: ''
      }
    ]
  },
  {
    id: 'privacy-cards',
    title: 'Privacy & Compact Cards',
    folder: 'Community Norms',
    authorId: 'claire',
    status: 'stale',
    pinned: false,
    banner: '',
    updatedAt: '2026-08-29',
    body: 'Back to [[Welcome to Tempo Handbook]].',
    revisions: [
      {
        id: 'r1',
        date: '2026-08-29',
        authorId: 'claire',
        note: 'Init',
        body: ''
      }
    ]
  },
  {
    id: 'theme-contrast',
    title: 'Theme & Contrast Standards',
    folder: 'Design System',
    authorId: 'hana',
    status: 'draft',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-17',
    body: '## Code-well polarity\n\nKeep code wells readable.',
    revisions: [
      {
        id: 'r1',
        date: '2026-12-17',
        authorId: 'hana',
        note: 'Init',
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
    body: 'Credits include Fabrizio Paterlini.',
    revisions: [
      {
        id: 'r1',
        date: '2026-12-05',
        authorId: 'nina',
        note: 'Init',
        body: ''
      }
    ]
  }
]

describe('Wiki helper utilities', () => {
  test('countWords, estimateReadMin, and extractExcerpt parse Markdown cleanly', () => {
    expect(countWords('')).toBe(0)
    expect(
      countWords('Hello [[Privacy & Compact Cards]] world')
    ).toBe(5)
    expect(estimateReadMin('short doc')).toBe(1)
    expect(
      extractExcerpt('> [!TIP]\n> Calm docs win.\n\nMore text.')
    ).toBe('Calm docs win.')
  })

  test('extractHeadings and extractWikiLinks ignore code fences', () => {
    const md = [
      '## Real Heading',
      'Link to [[Alpha]] and [[Beta|Alias]].',
      '```md',
      '## Fake Heading',
      '[[FakeLink]]',
      '```',
      '### Sub Heading'
    ].join('\n')
    expect(extractHeadings(md).map((h) => h.text)).toEqual([
      'Real Heading',
      'Sub Heading'
    ])
    expect(extractWikiLinks(md)).toEqual(['Alpha', 'Beta'])
  })

  test('renderMarkdownHtml renders headings, callouts, checklists, tables, code, and links', () => {
    const md = [
      '> [!TIP]',
      '> Helpful note.',
      '',
      '## Section One',
      '- [x] Check [[Privacy & Compact Cards]]',
      '- [ ] Check [[Missing Doc]]',
      '',
      '| A | B |',
      '| --- | --- |',
      '| 1 | 2 |',
      '',
      '```css',
      '.a { color: red; }',
      '```'
    ].join('\n')
    const html = renderMarkdownHtml(md, FIXTURE_PAGES)
    expect(html).toContain(
      `class='${documentCss.callout}' data-kind='tip'`
    )
    expect(html).toContain("id='sec-section-one'")
    expect(html).toContain("data-open-page='privacy-cards'")
    expect(html).toContain("data-create-missing='Missing Doc'")
    expect(html).toContain('<table>')
    expect(html).toContain("data-copy-code='c-0'")
  })

  test('toggleTaskInMarkdown toggles only the targeted checkbox outside code blocks', () => {
    const md = '```\n- [ ] ignore\n```\n- [ ] first\n- [x] second'
    expect(toggleTaskInMarkdown(md, 0)).toBe(
      '```\n- [ ] ignore\n```\n- [x] first\n- [x] second'
    )
    expect(toggleTaskInMarkdown(md, 1)).toBe(
      '```\n- [ ] ignore\n```\n- [ ] first\n- [ ] second'
    )
  })

  test('backlinks, broken links, unlinked mentions, and orphans detect graph relationships', () => {
    const welcome = FIXTURE_PAGES[0]!
    expect(findBacklinks(welcome, FIXTURE_PAGES).length).toBe(1)
    expect(findBrokenLinks(welcome, FIXTURE_PAGES)).toEqual([])
    const orphans = findOrphanPages(FIXTURE_PAGES)
    expect(orphans.some((p) => p.id === 'audio-licensing')).toBe(true)

    const samplePages: WikiPage[] = [
      {
        ...welcome,
        id: 'a',
        title: 'Design Tokens',
        body: 'Overview.'
      },
      {
        ...welcome,
        id: 'b',
        title: 'Buttons',
        body: 'Use Design Tokens.'
      }
    ]
    const mentions = findUnlinkedMentions(
      samplePages[0]!,
      samplePages
    )
    expect(mentions.length).toBe(1)
    expect(mentions[0]?.pageId).toBe('b')
  })

  test('computeLineDiff computes additions, deletions, and context rows', () => {
    const diff = computeLineDiff('a\nb\nc', 'a\nx\nc\nd')
    expect(diff.added).toBe(2)
    expect(diff.removed).toBe(1)
    expect(
      diff.rows.some((r) => r.kind === 'del' && r.txt === 'b')
    ).toBe(true)
    expect(
      diff.rows.some((r) => r.kind === 'add' && r.txt === 'x')
    ).toBe(true)
  })

  test('computeGraphLayout builds global and local 1-hop neighborhoods', () => {
    const global = computeGraphLayout(FIXTURE_PAGES, null, 'global')
    expect(global.nodes.length).toBe(4)
    expect(global.edges.length).toBe(2)

    const local = computeGraphLayout(
      FIXTURE_PAGES,
      'welcome',
      'local'
    )
    expect(local.nodes.length).toBe(3)
    expect(local.nodes.some((n) => n.id === 'welcome')).toBe(true)
  })

  test('searchVault matches titles, headings, and body snippets', () => {
    expect(searchVault(FIXTURE_PAGES, 'privacy')[0]?.pageId).toBe(
      'privacy-cards'
    )
    expect(
      searchVault(FIXTURE_PAGES, 'code-well polarity')[0]?.matchKind
    ).toBe('heading')
    expect(searchVault(FIXTURE_PAGES, 'fabrizio')[0]?.pageId).toBe(
      'audio-licensing'
    )
  })

  test('getHealthStats and getAdjacentPages return accurate data', () => {
    const health = getHealthStats(FIXTURE_PAGES)
    expect(health.total).toBe(4)
    expect(health.stale).toBe(1)
    expect(health.draft).toBe(1)
    expect(health.verified).toBe(2)

    const adj = getAdjacentPages('welcome', FIXTURE_PAGES)
    expect(adj.prev).toBeNull()
    expect(adj.next?.id).toBe('privacy-cards')
  })
})
