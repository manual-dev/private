import * as browser from './browser.ts'
import * as css from './style.css'

export interface EditorPage {
  id: string
  title: string
  body: string
}

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g
const CODE_BLOCK_RE = /```([\w-]*)\n([\s\S]*?)```/g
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

function resolvePageByTitle(title: string, pages: EditorPage[]) {
  const lower = title.trim().toLowerCase()
  return pages.find(
    (p) => p.title.toLowerCase() === lower || p.id === lower
  )
}

function parseTableCells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim())
}

function renderInline(text: string, pages: EditorPage[]) {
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

function EditorPreviewMarkdown({
  markdown,
  pages
}: {
  markdown: string
  pages: EditorPage[]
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

export function Editor({
  page = null,
  allPages = [],
  visible = false
}: {
  page?: EditorPage | null
  allPages?: EditorPage[]
  visible?: boolean
}) {
  const words = page ? countWords(page.body) : 0
  const readMin = page ? estimateReadMin(page.body) : 1

  return (
    <div
      class={css.stage}
      data-mode='editor'
      id='wk-view-edit'
      hidden={!visible}
    >
      <div class={css.edBar}>
        <div class={css.edTools}>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='**'
            title='Bold'
            onclick={browser.applyMdWrap}
          >
            <strong>B</strong>
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='*'
            title='Italic'
            onclick={browser.applyMdWrap}
          >
            <em>I</em>
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-line='## '
            title='Heading 2'
            onclick={browser.applyMdLine}
          >
            H2
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-wrap='`'
            title='Inline code'
            onclick={browser.applyMdWrap}
          >
            Code
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='callout'
            title='Insert callout'
            onclick={browser.applyMdInsert}
          >
            Callout
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='check'
            title='Insert checklist'
            onclick={browser.applyMdInsert}
          >
            Checklist
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-md-insert='table'
            title='Insert table'
            onclick={browser.applyMdInsert}
          >
            Table
          </button>
          <button
            type='button'
            class={css.toolBtn}
            data-accent='true'
            id='wk-insert-link-btn'
            title='Insert [[Wiki Link]]'
            onclick={browser.insertWikiLink}
          >
            [[Link]]
          </button>
        </div>

        <div
          class={css.seg}
          role='group'
          aria-label='Editor layout'
        >
          <button
            type='button'
            data-editor-pane='source'
            aria-pressed='false'
            onclick={browser.selectEditorPane}
          >
            Write
          </button>
          <button
            type='button'
            data-editor-pane='split'
            aria-pressed='true'
            onclick={browser.selectEditorPane}
          >
            Split
          </button>
          <button
            type='button'
            data-editor-pane='preview'
            aria-pressed='false'
            onclick={browser.selectEditorPane}
          >
            Preview
          </button>
        </div>
      </div>

      <div
        class={css.edGrid}
        id='wk-ed-grid'
        data-pane='split'
      >
        <div class={css.edSrc}>
          <input
            id='wk-ed-title'
            type='text'
            value={page?.title ?? ''}
            data-initial={page?.title ?? ''}
            placeholder='Page title…'
            aria-label='Page title'
            oninput={browser.syncEditorStats}
          />
          <textarea
            id='wk-ed-body'
            data-initial={page?.body ?? ''}
            placeholder='Write Markdown here… type [[ to link another page'
            aria-label='Markdown content'
            oninput={browser.syncEditorStats}
          >
            {page?.body ?? ''}
          </textarea>
          <div
            class={css.suggest}
            id='wk-suggest'
            role='listbox'
            aria-label='Link a page'
            hidden
          />
        </div>

        <div class={css.edPrev}>
          <div class={css.edPrevLabel}>Preview</div>
          <div class={css.edPrevScroll}>
            <h1
              class={css.docTitle}
              id='wk-ed-prev-title'
            >
              {page?.title ?? ''}
            </h1>
            <div
              class={css.prose}
              id='wk-ed-prev-body'
            >
              {page ? (
                <EditorPreviewMarkdown
                  markdown={page.body}
                  pages={allPages}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <footer class={css.edFoot}>
        <span
          class={css.edState}
          id='wk-ed-state'
        >
          Ready to save revision
        </span>
        <span
          class={css.edStats}
          id='wk-ed-stats'
        >
          {page
            ? `${words} ${words === 1 ? 'word' : 'words'} · ${readMin} min read`
            : '0 words'}
        </span>
        <span class={css.grow} />
        <button
          type='button'
          class={css.actionGhost}
          id='wk-ed-revert-btn'
          onclick={browser.revertEditor}
        >
          Revert
        </button>
        <button
          type='button'
          class={css.actionPrimary}
          id='wk-ed-save-rev-btn'
          onclick={browser.showCommitModal}
        >
          Save revision
        </button>
      </footer>
    </div>
  )
}
