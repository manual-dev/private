import { resolvePageByTitle, slugify } from './markdownUtils.ts'
import * as documentCss from './Document/style.css'

import type { WikiPage } from './types.ts'

const INLINE_TOKEN_RE = /(\[\[[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
const HEADING_RE = /^(#{2,3})\s+(.*)$/
const TASK_RE = /^[-*]\s+\[([ xX])\]\s+(.*)$/
const LIST_ITEM_RE = /^[-*]\s+(.*)$/
const ORDERED_ITEM_RE = /^\d+\.\s+(.*)$/
const TABLE_SEP_RE = /^\|?[\s:-]+\|[\s|:-]+\|?$/
const CALLOUT_TAG_RE = /^\[!(NOTE|TIP|WARNING)\]\s*(.*)$/i
const WIKI_LINK_PLAIN_RE = /\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g

function parseTableCells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function renderInline(text: string, pages: WikiPage[]) {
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
            class={documentCss.link}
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
          class={documentCss.link}
          data-missing='true'
          data-create-missing={targetTitle}
          title={`Create "${targetTitle}"`}
        >
          {display}
        </button>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={`c-${idx}`}>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`b-${idx}`}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={`i-${idx}`}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

export function WikiMarkdown({
  markdown,
  pages
}: {
  markdown: string
  pages: WikiPage[]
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
        <div key={`blk-${i}-${id}`} class={documentCss.code}>
          <div class={documentCss.codeHead}>
            <span>{lang}</span>
            <button
              type='button'
              class={documentCss.codeCopy}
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
          <h3 key={`h-${i}-${id}`} id={`sec-${id}`}>
            {renderInline(rawText, pages)}
          </h3>
        )
      } else {
        blocks.push(
          <h2 key={`h-${i}-${id}`} id={`sec-${id}`}>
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
        const label =
          kind === 'tip' ? 'Tip' : kind === 'warning' ? 'Warning' : 'Note'
        const rest = [firstMatch[2], ...quoteLines.slice(1)]
          .map((line) => line.trim())
          .filter(Boolean)
          .join(' ')
        blocks.push(
          <div
            key={`q-${i}`}
            class={documentCss.callout}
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
        <div key={`t-${i}`} class={documentCss.tableWrap}>
          <table>
            <thead>
              <tr>
                {headers.map((header, hIdx) => (
                  <th key={`th-${hIdx}`}>{renderInline(header, pages)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={`tr-${rIdx}`}>
                  {row.map((cell, cIdx) => (
                    <td key={`td-${cIdx}`}>{renderInline(cell, pages)}</td>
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
      const items: { checked: boolean; idx: number; text: string }[] = []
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
        <ul key={`tl-${i}`} class={documentCss.taskList}>
          {items.map((item) => (
            <li
              key={`tk-${item.idx}`}
              class={documentCss.task}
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
