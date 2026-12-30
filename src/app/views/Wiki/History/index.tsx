import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export type WikiDiffMode = 'unified' | 'side'

export interface HistoryMember {
  id: string
  name: string
}

export interface HistoryRevision {
  id: string
  date: string
  authorId: string
  note: string
  body: string
}

export interface HistoryPage {
  id: string
  body: string
  revisions: HistoryRevision[]
}

interface DiffRow {
  kind: 'add' | 'del' | 'ctx'
  a: number | ''
  b: number | ''
  txt: string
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

function getRevisionBody(page: HistoryPage, revId: string): string {
  const rev = page.revisions.find((r) => r.id === revId)
  if (!rev) {
    return page.body
  }
  return rev.body || page.body
}

function computeLineDiff(fromText: string, toText: string) {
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

  const rows: DiffRow[] = []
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

function buildDiffHref(
  pageId: string,
  fromId: string,
  toId: string,
  mode: WikiDiffMode
): string {
  const params = new URLSearchParams()
  if (fromId) {
    params.set('from', fromId)
  }
  if (toId) {
    params.set('to', toId)
  }
  if (mode === 'side') {
    params.set('mode', 'side')
  }
  const qs = params.toString()
  return `/wiki/page/${encodeURIComponent(pageId)}/history${qs ? `?${qs}` : ''}`
}

export function History({
  page = null,
  members = {},
  visible = false,
  selectedFrom = '',
  selectedTo = '',
  diffMode = 'unified'
}: {
  page?: HistoryPage | null
  members?: Record<string, HistoryMember>
  visible?: boolean
  selectedFrom?: string
  selectedTo?: string
  diffMode?: WikiDiffMode
}) {
  const revs = page?.revisions ?? []
  const defaultFrom =
    revs.length > 1 ? revs[revs.length - 2] : (revs[0] ?? null)
  const defaultTo = revs.length > 0 ? revs[revs.length - 1] : null
  const fromRev =
    revs.find((r) => r.id === selectedFrom) ?? defaultFrom
  const toRev = revs.find((r) => r.id === selectedTo) ?? defaultTo
  const diff =
    page && fromRev && toRev
      ? computeLineDiff(
          getRevisionBody(page, fromRev.id),
          getRevisionBody(page, toRev.id)
        )
      : null
  const toAuthor = toRev ? (members[toRev.authorId] ?? null) : null
  const unifiedHref = page
    ? buildDiffHref(
        page.id,
        fromRev?.id ?? '',
        toRev?.id ?? '',
        'unified'
      )
    : '#'
  const sideHref = page
    ? buildDiffHref(
        page.id,
        fromRev?.id ?? '',
        toRev?.id ?? '',
        'side'
      )
    : '#'

  return (
    <div
      class={css.stage}
      data-mode='diff'
      id='wk-view-diff'
      hidden={!visible}
    >
      <div class={css.diffBar}>
        <div class={css.diffPickers}>
          <label>
            <span>From</span>
            <select
              id='wk-diff-from'
              aria-label='Compare from revision'
              onchange={browser.navigateHistoryDiff}
            >
              {revs.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  selected={fromRev?.id === r.id}
                >
                  {r.id} · {formatShortDate(r.date)} — {r.note}
                </option>
              ))}
            </select>
          </label>
          <span aria-hidden='true'>→</span>
          <label>
            <span>To</span>
            <select
              id='wk-diff-to'
              aria-label='Compare to revision'
              onchange={browser.navigateHistoryDiff}
            >
              {revs.map((r) => (
                <option
                  key={r.id}
                  value={r.id}
                  selected={toRev?.id === r.id}
                >
                  {r.id} · {formatShortDate(r.date)} — {r.note}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div class={css.diffRight}>
          <span
            class={css.diffAdd}
            id='wk-diff-add'
          >
            +{diff?.added ?? 0}
          </span>
          <span
            class={css.diffDel}
            id='wk-diff-del'
          >
            −{diff?.removed ?? 0}
          </span>
          <div
            class={css.seg}
            role='group'
            aria-label='Diff layout'
          >
            <a
              href={unifiedHref}
              data-diff-mode='unified'
              aria-pressed={diffMode === 'unified' ? 'true' : 'false'}
            >
              Unified
            </a>
            <a
              href={sideHref}
              data-diff-mode='side'
              aria-pressed={diffMode === 'side' ? 'true' : 'false'}
            >
              Split
            </a>
          </div>
          {page && fromRev ? (
            <button
              action={api.restoreWikiRevision}
              data={{ pageId: page.id, revId: fromRev.id }}
              class={css.actionGhost}
              id='wk-diff-restore-btn'
            >
              Restore From
            </button>
          ) : null}
        </div>
      </div>

      <div
        class={css.diffBody}
        id='wk-diff-mount'
      >
        {toRev && diff ? (
          <>
            <div class={css.diffMetaRow}>
              <strong>{toRev.id}</strong> ·{' '}
              {toAuthor?.name ?? 'Member'} on{' '}
              {formatShortDate(toRev.date)} — {toRev.note}
            </div>
            {diff.added === 0 && diff.removed === 0 ? (
              <p class={css.emptyNote}>
                No differences between the selected revisions. Save a
                new revision from the Edit view to compare changes.
              </p>
            ) : null}
            {(diff.added !== 0 || diff.removed !== 0) &&
            diffMode === 'side' ? (
              <div class={css.diffSide}>
                <table class={css.diffTable}>
                  <tbody>
                    {diff.rows
                      .filter((row) => row.kind !== 'add')
                      .map((row, idx) => (
                        <tr
                          key={`l-${idx}-${row.kind}`}
                          class={css.diffRow}
                          data-kind={row.kind}
                        >
                          <td class={css.diffNum}>{row.a}</td>
                          <td>
                            {row.kind === 'del' ? '−' : ' '} {row.txt}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <table class={css.diffTable}>
                  <tbody>
                    {diff.rows
                      .filter((row) => row.kind !== 'del')
                      .map((row, idx) => (
                        <tr
                          key={`r-${idx}-${row.kind}`}
                          class={css.diffRow}
                          data-kind={row.kind}
                        >
                          <td class={css.diffNum}>{row.b}</td>
                          <td>
                            {row.kind === 'add' ? '+' : ' '} {row.txt}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {(diff.added !== 0 || diff.removed !== 0) &&
            diffMode !== 'side' ? (
              <table class={css.diffTable}>
                <tbody>
                  {diff.rows.map((row, idx) => {
                    let prefix = ' '
                    if (row.kind === 'add') {
                      prefix = '+'
                    } else if (row.kind === 'del') {
                      prefix = '−'
                    }
                    return (
                      <tr
                        key={`${idx}-${row.kind}`}
                        class={css.diffRow}
                        data-kind={row.kind}
                      >
                        <td class={css.diffNum}>{row.a}</td>
                        <td class={css.diffNum}>{row.b}</td>
                        <td>
                          {prefix} {row.txt}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
