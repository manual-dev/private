import * as documentCss from './Document/style.css'

import { describe, expect, test } from 'bun:test'

import {
  SEED_PAGES,
  computeGraphLayout,
  computeLineDiff,
  countWords,
  estimateReadMin,
  extractExcerpt,
  extractHeadings,
  extractWikiLinks,
  findBacklinks,
  findBrokenLinks,
  findOrphanPages,
  findUnlinkedMentions,
  getAdjacentPages,
  getHealthStats,
  renderMarkdownHtml,
  searchVault,
  serializeInitialData,
  toggleTaskInMarkdown
} from './data.ts'

describe('Wiki data helpers', () => {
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
    const html = renderMarkdownHtml(md, SEED_PAGES)
    expect(html).toContain(`class='${documentCss.callout}' data-kind='tip'`)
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
    const welcome = SEED_PAGES[0]
    expect(findBacklinks(welcome, SEED_PAGES).length).toBeGreaterThan(
      0
    )
    expect(findBrokenLinks(welcome, SEED_PAGES)).toEqual([])
    const orphans = findOrphanPages(SEED_PAGES)
    expect(orphans.some((p) => p.id === 'audio-licensing')).toBe(true)

    const samplePages = [
      {
        ...welcome,
        id: 'a',
        title: 'Design Tokens',
        body: 'Overview of tokens.'
      },
      {
        ...welcome,
        id: 'b',
        title: 'Buttons',
        body: 'Use Design Tokens for spacing.'
      }
    ]
    const mentions = findUnlinkedMentions(samplePages[0], samplePages)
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
    const global = computeGraphLayout(SEED_PAGES, null, 'global')
    expect(global.nodes.length).toBe(10)
    expect(global.edges.length).toBeGreaterThan(5)

    const local = computeGraphLayout(SEED_PAGES, 'welcome', 'local')
    expect(local.nodes.length).toBeLessThan(10)
    expect(local.nodes.some((n) => n.id === 'welcome')).toBe(true)
  })

  test('searchVault matches titles, headings, and body snippets', () => {
    expect(searchVault(SEED_PAGES, 'privacy')[0]?.pageId).toBe(
      'privacy-cards'
    )
    expect(
      searchVault(SEED_PAGES, 'code-well polarity')[0]?.matchKind
    ).toBe('heading')
    expect(searchVault(SEED_PAGES, 'fabrizio')[0]?.pageId).toBe(
      'audio-licensing'
    )
  })

  test('getHealthStats, getAdjacentPages, and serializeInitialData return accurate data', () => {
    const health = getHealthStats(SEED_PAGES)
    expect(health.total).toBe(10)
    expect(health.stale).toBe(1)
    expect(health.draft).toBe(1)
    expect(health.verified).toBe(8)

    const adj = getAdjacentPages('welcome', SEED_PAGES)
    expect(adj.prev).toBeNull()
    expect(adj.next).not.toBeNull()

    const parsed = JSON.parse(serializeInitialData())
    expect(parsed.pages.length).toBe(10)
    expect(parsed.folders.length).toBe(5)
  })
})
