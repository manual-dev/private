import * as browser from '../browser.ts'
import * as css from '../style.css'

export function Graph() {
  return (
    <div
      class={`${css.stage} ${css.stageGraph}`}
      id='wk-view-graph'
      hidden
    >
      <div class={css.graphBar}>
        <div class={css.seg} role='group' aria-label='Graph scope'>
          <button
            type='button'
            data-graph-scope='global'
            aria-pressed='true'
            onclick={browser.selectGraphScope}
          >
            All pages
          </button>
          <button
            type='button'
            data-graph-scope='local'
            aria-pressed='false'
            onclick={browser.selectGraphScope}
          >
            Connected to current
          </button>
        </div>

        <span class={css.graphStat} id='wk-graph-stat' />
        <span class={css.grow} />
        <div class={css.graphLegend}>
          <span>
            <i class={css.verified} />
            Verified
          </span>
          <span>
            <i class={css.stale} />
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
          onclick={browser.openGraphNode}
          onkeydown={browser.activateGraphNode}
          onmouseover={browser.highlightGraphNode}
          onmouseout={browser.clearGraphHighlight}
          viewBox='0 0 820 520'
          role='img'
          aria-label='Wiki page link graph'
        />
      </div>
    </div>
  )
}
