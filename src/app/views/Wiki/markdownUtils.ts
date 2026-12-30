import * as documentCss from './Document/style.css'

import type {
  WikiBacklink,
  WikiHeading,
  WikiMention,
  WikiPage
} from './types.ts'

export const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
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
          return `<a href='/wiki/page/${encodeURIComponent(match.id)}' class='${documentCss.link}' data-open-page='${escapeHtml(match.id)}'>${escapeHtml(display)}</a>`
        }
        return `<button type='button' class='${documentCss.link}' data-missing='true' data-create-missing='${escapeHtml(targetTitle)}' title='Create "${escapeHtml(targetTitle)}"'>${escapeHtml(display)}</button>`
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
        let label = 'Note'
        if (kind === 'tip') {
          label = 'Tip'
        } else if (kind === 'warning') {
          label = 'Warning'
        }
        const rest = [firstMatch[2], ...quoteLines.slice(1)]
          .map((l) => l.trim())
          .filter(Boolean)
          .join(' ')
        html.push(
          `<div class='${documentCss.callout}' data-kind='${escapeHtml(kind)}'><strong>${label}</strong><p>${renderInlineHtml(rest, pages, 'button')}</p></div>`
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
          `<li class='${documentCss.task}' data-done='${checked ? 'true' : 'false'}'><label><input type='checkbox' data-toggle-task='${idx}'${checked ? ' checked' : ''} /><span>${renderInlineHtml(tm[2], pages, 'button')}</span></label></li>`
        )
        i += 1
      }
      html.push(
        `<ul class='${documentCss.taskList}'>${items.join('')}</ul>`
      )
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
