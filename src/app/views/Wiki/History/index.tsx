import { restoreWikiRevision } from '../api.ts'
import * as asideCss from '../Aside/style.css'
import { computeLineDiff, getRevisionBody } from '../graphDiff.ts'
import { formatShortDate } from '../markdownUtils.ts'
import * as historyBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiMember, WikiPage } from '../types.ts'

export type WikiDiffMode = 'unified' | 'side'

function buildDiffHref(
  pageId: string,
  fromId: string,
  toId: string,
  mode: WikiDiffMode
): string {
  const params = new URLSearchParams()
  if (fromId) params.set('from', fromId)
  if (toId) params.set('to', toId)
  if (mode === 'side') params.set('mode', 'side')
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
  page?: WikiPage | null
  members?: Record<string, WikiMember>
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
    ? buildDiffHref(page.id, fromRev?.id ?? '', toRev?.id ?? '', 'unified')
    : '#'
  const sideHref = page
    ? buildDiffHref(page.id, fromRev?.id ?? '', toRev?.id ?? '', 'side')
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
              onchange={historyBrowser.navigateHistoryDiff}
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
              onchange={historyBrowser.navigateHistoryDiff}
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
          <span class={css.diffAdd} id='wk-diff-add'>
            +{diff?.added ?? 0}
          </span>
          <span class={css.diffDel} id='wk-diff-del'>
            −{diff?.removed ?? 0}
          </span>
          <div class={css.seg} role='group' aria-label='Diff layout'>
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
              action={restoreWikiRevision}
              data={{ pageId: page.id, revId: fromRev.id }}
              class={css.ghostBtn}
              id='wk-diff-restore-btn'
            >
              Restore From
            </button>
          ) : null}
        </div>
      </div>

      <div class={css.diffBody} id='wk-diff-mount'>
        {toRev && diff ? (
          <>
            <div class={css.diffMetaRow}>
              <strong>{toRev.id}</strong> · {toAuthor?.name ?? 'Member'} on{' '}
              {formatShortDate(toRev.date)} — {toRev.note}
            </div>
            {diff.added === 0 && diff.removed === 0 ? (
              <p class={asideCss.emptyNote}>
                No differences between the selected revisions. Save a new
                revision from the Edit view to compare changes.
              </p>
            ) : diffMode === 'side' ? (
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
            ) : (
              <table class={css.diffTable}>
                <tbody>
                  {diff.rows.map((row, idx) => {
                    const prefix =
                      row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : ' '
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
            )}
          </>
        ) : null}
      </div>
    </div>
  )
}
