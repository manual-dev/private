import * as browser from '../browser.ts'
import * as parentCss from '../style.css'
import * as css from './style.css'
export function MonthView() {
  return (
    <section
      class={parentCss.stage}
      id='ev-view-month'
      aria-label='Month calendar'
      hidden
    >
      <div class={css.monthWrap}>
        <div class={css.monthMeta}>
          <span id='ev-month-stat' />
          <div class={css.legend}>
            <span>
              <i class={`${parentCss.fmtDot} ${parentCss.virtual}`} /> Virtual
            </span>
            <span>
              <i class={`${parentCss.fmtDot} ${css.physical}`} /> In-person
            </span>
            <span>
              <i class={`${parentCss.fmtDot} ${parentCss.hybrid}`} /> Hybrid
            </span>
          </div>
        </div>
        <div class={css.monthWeekdays} id='ev-month-weekdays' />
        <div
          class={css.monthGrid}
          id='ev-month-grid'
          onclick={browser.handleClick}
        />
        <div
          class={css.dayStrip}
          id='ev-day-strip'
          onclick={browser.handleClick}
          hidden
        />
      </div>
    </section>
  )
}

export function WeekView() {
  return (
    <section
      class={parentCss.stage}
      id='ev-view-week'
      aria-label='Week calendar'
      hidden
    >
      <div class={css.weekWrap}>
        <div class={css.weekHead} id='ev-week-head' />
        <div class={css.weekScroll} id='ev-week-scroll'>
          <div class={css.weekBody}>
            <div class={css.weekHours} id='ev-week-hours' />
            <div
              class={css.weekCols}
              id='ev-week-cols'
              onclick={browser.handleClick}
            />
            <div class={css.weekNow} id='ev-week-now' hidden />
          </div>
        </div>
      </div>
    </section>
  )
}
