import * as browser from '../browser.ts'
import * as historyBrowser from './browser.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function History() {
  return (
    <div
      class={`${parentCss.stage} ${parentCss.stageDiff}`}
      id='wk-view-diff'
      hidden
    >
      <div class={css.diffBar}>
        <div class={css.diffPickers}>
          <label>
            <span>From</span>
            <select
              id='wk-diff-from'
              aria-label='Compare from revision'
              onchange={historyBrowser.selectDiffFrom}
            />
          </label>
          <span aria-hidden='true'>→</span>
          <label>
            <span>To</span>
            <select
              id='wk-diff-to'
              aria-label='Compare to revision'
              onchange={historyBrowser.selectDiffTo}
            />
          </label>
        </div>

        <div class={css.diffRight}>
          <span class={css.diffAdd} id='wk-diff-add'>
            +0
          </span>
          <span class={css.diffDel} id='wk-diff-del'>
            −0
          </span>
          <div class={parentCss.seg} role='group' aria-label='Diff layout'>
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
          <button
            type='button'
            class={parentCss.ghostBtn}
            id='wk-diff-restore-btn'
            onclick={historyBrowser.restoreRevision}
          >
            Restore From
          </button>
        </div>
      </div>

      <div class={css.diffBody} id='wk-diff-mount' />
    </div>
  )
}
