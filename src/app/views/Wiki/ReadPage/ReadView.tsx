import { Avatar } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

type WikiStatus = 'verified' | 'stale' | 'draft'

export interface ReadMember {
  id: string
  name: string
  role: string
  avatar: string
  illus?: boolean
}

export interface ReadPage {
  id: string
  title: string
  folder: string
  authorId: string
  status: WikiStatus
  banner: string
  updatedAt: string
  body: string
}

const FOLDERS: string[] = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const STATUS_LABELS: Record<WikiStatus, string> = {
  verified: 'Verified',
  stale: 'Needs review',
  draft: 'Draft'
}

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
const INLINE_CODE_RE = /`[^`]+`/g
const WORD_CHAR_RE = /[a-z0-9]/i
const WORD_SPLIT_RE = /\s+/
const INLINE_TOKEN_RE =
  /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
const HEADING_RE = /^(#{2,3})\s+(.*)$/
const TASK_RE = /^[-*]\s+\[([ xX])\]\s+(.*)$/
const LIST_ITEM_RE = /^[-*]\s+(.*)$/
const ORDERED_ITEM_RE = /^\d+\.\s+(.*)$/
const TABLE_SEP_RE = /^\|?[\s:-]+\|[\s|:-]+\|?$/
const CALLOUT_TAG_RE = /^\[!(NOTE|TIP|WARNING)\]\s*(.*)$/i
const WIKI_LINK_PLAIN_RE = /\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_EDGE_RE = /^-+|-+$/g

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(SLUG_NON_ALNUM_RE, '-')
      .replace(SLUG_EDGE_RE, '') || 'section'
  )
}

function countWords(markdown: string): number {
  const cleaned = markdown
    .replace(CODE_BLOCK_RE, ' ')
    .replace(WIKI_LINK_RE, '$1')
    .trim()
  if (!cleaned) {
    return 0
  }
  return cleaned
    .split(WORD_SPLIT_RE)
    .filter((tok) => WORD_CHAR_RE.test(tok)).length
}

function estimateReadMin(markdown: string): number {
  return Math.max(1, Math.ceil(countWords(markdown) / 220))
}

function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) {
    return iso
  }
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function extractWikiLinks(markdown: string): string[] {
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

function resolvePageByTitle(title: string, pages: ReadPage[]) {
  const lower = title.trim().toLowerCase()
  return pages.find(
    (p) => p.title.toLowerCase() === lower || p.id === lower
  )
}

function findBacklinks(target: ReadPage, pages: ReadPage[]) {
  const targetTitle = target.title.toLowerCase()
  const out: { pageId: string; title: string; snippet: string }[] = []
  for (const page of pages) {
    if (page.id === target.id) {
      continue
    }
    const hitLine = page.body.split('\n').find((line) => {
      const links = extractWikiLinks(line)
      return links.some((l) => l.toLowerCase() === targetTitle)
    })
    if (hitLine) {
      out.push({
        pageId: page.id,
        title: page.title,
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

function getAdjacentPages(pageId: string, pages: ReadPage[]) {
  const ordered: ReadPage[] = []
  for (const folder of FOLDERS) {
    for (const page of pages) {
      if (page.folder === folder) {
        ordered.push(page)
      }
    }
  }
  for (const page of pages) {
    if (!FOLDERS.includes(page.folder)) {
      ordered.push(page)
    }
  }
  const idx = ordered.findIndex((p) => p.id === pageId)
  if (idx === -1) {
    return { prev: null, next: null }
  }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null
  }
}

function parseTableCells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function renderInline(text: string, pages: ReadPage[]) {
  const parts = text.split(INLINE_TOKEN_RE)
  return parts.map((part, idx) => {
    if (part.startsWith('[[') && part.endsWith(']]')) {
      const inner = part.slice(2, -2)
      const [rawTitle, rawAlias] = inner.split('|')
      const targetTitle = rawTitle.trim()
      const display = (rawAlias ?? rawTitle).trim()
      const match = resolvePageByTitle(targetTitle, pages)
      if (match) {
        return (
          <a
            key={`wl-${idx}`}
            href={`/wiki/page/${encodeURIComponent(match.id)}`}
            class={css.link}
            data-open-page={match.id}
          >
            {display}
          </a>
        )
      }
      return (
        <button
          key={`wl-${idx}`}
          type='button'
          class={css.link}
          data-missing='true'
          data-create-missing={targetTitle}
          title={`Create "${targetTitle}"`}
        >
          {display}
        </button>
      )
    }
    if (
      part.startsWith('`') &&
      part.endsWith('`') &&
      part.length > 2
    ) {
      return <code key={`c-${idx}`}>{part.slice(1, -1)}</code>
    }
    if (
      part.startsWith('**') &&
      part.endsWith('**') &&
      part.length > 4
    ) {
      return <strong key={`b-${idx}`}>{part.slice(2, -2)}</strong>
    }
    if (
      part.startsWith('*') &&
      part.endsWith('*') &&
      part.length > 2
    ) {
      return <em key={`i-${idx}`}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

function ReadMarkdown({
  markdown,
  pages
}: {
  markdown: string
  pages: ReadPage[]
}) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n')
  const blocks: unknown[] = []
  const headingSeen = new Map<string, number>()
  let taskIndex = 0
  let codeIndex = 0
  let i = 0

  while (i < lines.length) {
    const trimmed = lines[i].trim()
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
      blocks.push(
        <div
          key={`blk-${i}-${id}`}
          class={css.code}
        >
          <div class={css.codeHead}>
            <span>{lang}</span>
            <button
              type='button'
              class={css.codeCopy}
              data-copy-code={id}
            >
              Copy
            </button>
          </div>
          <pre>
            <code id={`wk-code-${id}`}>{codeLines.join('\n')}</code>
          </pre>
        </div>
      )
      continue
    }

    const heading = HEADING_RE.exec(trimmed)
    if (heading) {
      const level = heading[1].length === 3 ? 3 : 2
      const rawText = heading[2].trim()
      const plainText = rawText.replace(WIKI_LINK_PLAIN_RE, '$1')
      const base = slugify(plainText)
      const count = headingSeen.get(base) ?? 0
      headingSeen.set(base, count + 1)
      const id = count === 0 ? base : `${base}-${count}`
      if (level === 3) {
        blocks.push(
          <h3
            key={`h-${i}-${id}`}
            id={`sec-${id}`}
          >
            {renderInline(rawText, pages)}
          </h3>
        )
      } else {
        blocks.push(
          <h2
            key={`h-${i}-${id}`}
            id={`sec-${id}`}
          >
            {renderInline(rawText, pages)}
          </h2>
        )
      }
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
          .map((line) => line.trim())
          .filter(Boolean)
          .join(' ')
        blocks.push(
          <div
            key={`q-${i}`}
            class={css.callout}
            data-kind={kind}
          >
            <strong>{label}</strong>
            <p>{renderInline(rest, pages)}</p>
          </div>
        )
      } else {
        blocks.push(
          <blockquote key={`q-${i}`}>
            <p>{renderInline(quoteLines.join(' '), pages)}</p>
          </blockquote>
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
      blocks.push(
        <div
          key={`t-${i}`}
          class={css.tableWrap}
        >
          <table>
            <thead>
              <tr>
                {headers.map((header, hIdx) => (
                  <th key={`th-${hIdx}`}>
                    {renderInline(header, pages)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={`tr-${rIdx}`}>
                  {row.map((cell, cIdx) => (
                    <td key={`td-${cIdx}`}>
                      {renderInline(cell, pages)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    if (TASK_RE.test(trimmed)) {
      const items: { checked: boolean; idx: number; text: string }[] =
        []
      while (i < lines.length) {
        const tm = TASK_RE.exec(lines[i].trim())
        if (!tm) {
          break
        }
        items.push({
          checked: tm[1].toLowerCase() === 'x',
          idx: taskIndex,
          text: tm[2]
        })
        taskIndex += 1
        i += 1
      }
      blocks.push(
        <ul
          key={`tl-${i}`}
          class={css.taskList}
        >
          {items.map((item) => (
            <li
              key={`tk-${item.idx}`}
              class={css.task}
              data-done={item.checked ? 'true' : 'false'}
            >
              <label>
                <input
                  type='checkbox'
                  data-toggle-task={String(item.idx)}
                  checked={item.checked}
                />
                <span>{renderInline(item.text, pages)}</span>
              </label>
            </li>
          ))}
        </ul>
      )
      continue
    }

    if (LIST_ITEM_RE.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length) {
        const lm = LIST_ITEM_RE.exec(lines[i].trim())
        if (!lm || TASK_RE.test(lines[i].trim())) {
          break
        }
        items.push(lm[1])
        i += 1
      }
      blocks.push(
        <ul key={`ul-${i}`}>
          {items.map((item, idx) => (
            <li key={`li-${idx}`}>{renderInline(item, pages)}</li>
          ))}
        </ul>
      )
      continue
    }

    if (ORDERED_ITEM_RE.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length) {
        const om = ORDERED_ITEM_RE.exec(lines[i].trim())
        if (!om) {
          break
        }
        items.push(om[1])
        i += 1
      }
      blocks.push(
        <ol key={`ol-${i}`}>
          {items.map((item, idx) => (
            <li key={`oli-${idx}`}>{renderInline(item, pages)}</li>
          ))}
        </ol>
      )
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
    blocks.push(
      <p key={`p-${i}`}>{renderInline(paraLines.join(' '), pages)}</p>
    )
  }

  return <>{blocks}</>
}

export function ReadView({
  page,
  allPages,
  members
}: {
  page: ReadPage
  allPages: ReadPage[]
  members: Record<string, ReadMember>
}) {
  const author = members[page.authorId]
  const readMin = estimateReadMin(page.body)
  const backlinks = findBacklinks(page, allPages)
  const { prev, next } = getAdjacentPages(page.id, allPages)
  const statusText =
    page.status === 'verified'
      ? `Verified ${formatShortDate(page.updatedAt)}`
      : `${STATUS_LABELS[page.status]} · ${formatShortDate(page.updatedAt)}`

  return (
    <div
      class={css.stage}
      id='wk-view-read'
      onscroll={browser.syncReaderProgress}
    >
      <article
        class={css.docWrap}
        id='wk-doc-mount'
        onclick={browser.handleClick}
      >
        {page.status === 'stale' ? (
          <div class={css.staleBanner}>
            <div>
              <strong>Needs review</strong>
              <span>
                Last updated {formatShortDate(page.updatedAt)}. Verify
                accuracy before sharing.
              </span>
            </div>
            <div class={css.staleActions}>
              <a
                href={`/wiki/page/${encodeURIComponent(page.id)}/edit`}
                class={css.actionGhost}
                data-set-view='edit'
              >
                Edit
              </a>
              <button
                action={api.verifyWikiPage}
                data={{ pageId: page.id }}
                class={css.actionPrimary}
              >
                Verify today
              </button>
            </div>
          </div>
        ) : null}

        {page.banner ? (
          <figure class={css.docBanner}>
            <img
              src={page.banner}
              alt=''
            />
          </figure>
        ) : null}

        <header class={css.docHeader}>
          <div class={css.docKicker}>
            <span class={css.docSpace}>{page.folder}</span>
            <span aria-hidden='true'>·</span>
            <span
              class={css.statusTxt}
              data-status={page.status}
            >
              {statusText}
            </span>
            <span aria-hidden='true'>·</span>
            <span>{readMin} min read</span>
          </div>
          <h1 class={css.docTitle}>{page.title}</h1>
          <div class={css.docByline}>
            {author ? (
              <Avatar
                src={author.avatar}
                alt=''
                referrerPolicy='no-referrer'
                class={css.memberPortrait}
                data-size='xs'
                data-illus={author.illus ? 'true' : 'false'}
              />
            ) : null}
            <strong>{author?.name ?? 'Member'}</strong>
            <span aria-hidden='true'>·</span>
            <span>{author?.role ?? 'Contributor'}</span>
          </div>
        </header>

        <div class={css.prose}>
          <ReadMarkdown
            markdown={page.body}
            pages={allPages}
          />
        </div>

        {backlinks.length > 0 ? (
          <section class={css.backlinksFoot}>
            <h3>
              Referenced by {backlinks.length}{' '}
              {backlinks.length === 1 ? 'page' : 'pages'}
            </h3>
            <div class={css.blGrid}>
              {backlinks.map((bl) => (
                <a
                  key={bl.pageId}
                  href={`/wiki/page/${encodeURIComponent(bl.pageId)}`}
                  class={css.blCard}
                  data-open-page={bl.pageId}
                >
                  <strong>{bl.title}</strong>
                  <span>{bl.snippet}</span>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        {prev || next ? (
          <nav
            class={css.pager}
            aria-label='Adjacent pages'
          >
            {prev ? (
              <a
                href={`/wiki/page/${encodeURIComponent(prev.id)}`}
                class={css.pagerBtn}
                data-open-page={prev.id}
              >
                <span>← Previous</span>
                <strong>{prev.title}</strong>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a
                href={`/wiki/page/${encodeURIComponent(next.id)}`}
                class={css.pagerBtn}
                data-dir='next'
                data-open-page={next.id}
              >
                <span>Next →</span>
                <strong>{next.title}</strong>
              </a>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </article>
    </div>
  )
}
