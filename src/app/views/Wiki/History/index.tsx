import { restoreWikiRevision } from '../api.ts'
import * as asideCss from '../Aside/style.css'
import { computeLineDiff, getRevisionBody } from '../graphDiff.ts'
import { formatShortDate } from '../markdownUtils.ts'
import * as historyBrowser from './browser.ts'
import * as css from './style.css'

import type { WikiMember, WikiPage } from '../types.ts'

export function History({
  page = null,
  members = {},
  visible = false
}: {
  page?: WikiPage | null
  members?: Record<string, WikiMember>
  visible?: boolean
}) {
  const revs = page?.revisions ?? []
  const fromRev = revs.length > 1 ? revs[revs.length - 2] : (revs[0] ?? null)
  const toRev = revs.length > 0 ? revs[revs.length - 1] : null
  const diff =
    page && fromRev && toRev
      ? computeLineDiff(
          getRevisionBody(page, fromRev.id),
          getRevisionBody(page, toRev.id)
        )
      : null
  const toAuthor = toRev ? (members[toRev.authorId] ?? null) : null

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
              onchange={historyBrowser.selectDiffFrom}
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
              onchange={historyBrowser.selectDiffTo}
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
            <button
              type='button'
              data-diff-mode='unified'
              aria-pressed='true'
              onclick={historyBrowser.selectDiffMode}
            >
              Unified
            </button>
            <button
              type='button'
              data-diff-mode='side'
              aria-pressed='false'
              onclick={historyBrowser.selectDiffMode}
            >
              Split
            </button>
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
