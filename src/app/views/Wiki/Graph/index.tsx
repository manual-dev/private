import * as browser from '../browser.ts'
import * as graphBrowser from './browser.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function Graph() {
  return (
    <div
      class={`${parentCss.stage} ${parentCss.stageGraph}`}
      id='wk-view-graph'
      hidden
    >
      <div class={css.graphBar}>
        <div class={parentCss.seg} role='group' aria-label='Graph scope'>
          <button
            type='button'
            data-graph-scope='global'
            aria-pressed='true'
            onclick={graphBrowser.selectGraphScope}
          >
            All pages
          </button>
          <button
            type='button'
            data-graph-scope='local'
            aria-pressed='false'
            onclick={graphBrowser.selectGraphScope}
          >
            Connected to current
          </button>
        </div>

        <span class={css.graphStat} id='wk-graph-stat' />
        <span class={parentCss.grow} />
        <div class={css.graphLegend}>
          <span>
            <i class={css.isVerified} />
            Verified
          </span>
          <span>
            <i class={parentCss.stale} />
            Needs review
          </span>
          <span>
            <i class={css.orphan} />
            Unlinked
          </span>
        </div>
      </div>

      <div class={css.graphStage}>
        <svg
          id='wk-graph-svg'
          class={css.graphSvg}
          onclick={graphBrowser.openGraphNode}
          onkeydown={graphBrowser.activateGraphNode}
          onmouseover={graphBrowser.highlightGraphNode}
          onmouseout={graphBrowser.clearGraphHighlight}
          viewBox='0 0 820 520'
          role='img'
          aria-label='Wiki page link graph'
        />
      </div>
    </div>
  )
}
