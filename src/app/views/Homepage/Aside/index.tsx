import * as windowBrowser from '../../Window/browser.ts'
import * as browser from '../browser.ts'
import * as parentCss from '../style.css'
import * as asideBrowser from './browser.ts'
import { CATCHUP_ITEMS, MEMBERS } from './data.ts'
import * as css from './style.css'

export function AsideHead() {
  return (
    <div class={css.asideHead}>
      <div class={css.haTabs} role='tablist'>
        <button
          type='button'
          class={css.haTab}
          data-aside-tab='catchup'
          data-active='true'
          onclick={asideBrowser.selectAsideTab}
        >
          Catch up{' '}
          <span class={css.haBadge} id='home-catchup-badge'>
            {CATCHUP_ITEMS.length}
          </span>
        </button>
        <button
          type='button'
          class={css.haTab}
          data-aside-tab='saved'
          onclick={asideBrowser.selectAsideTab}
        >
          Saved{' '}
          <span
            class={`${css.haBadge} ${css.muted}`}
            id='home-saved-badge'
          >
            2
          </span>
        </button>
      </div>
      <button
        type='button'
        class={css.haClose}
        aria-label='Close panel'
        onclick={windowBrowser.closeWindowDrawers}
      >
        ×
      </button>
    </div>
  )
}

export function Aside() {
  return (
    <div class={css.asideBody}>
      <div class={css.haPanel} id='ha-panel-catchup'>
        <div class={css.haRowHead}>
          <span class={parentCss.label}>Private to you</span>
          <button
            type='button'
            class={css.haLinkBtn}
            onclick={asideBrowser.clearCatchup}
          >
            Mark all done
          </button>
        </div>
        <div class={css.catchupList} id='home-catchup-list'>
          {CATCHUP_ITEMS.map((item) => (
            <div class={css.catchupItem} data-catchup-id={item.id}>
              <a href={item.href} class={css.ciMain}>
                <span class={css.ciApp}>{item.app}</span>
                <span class={css.ciTime}>{item.time}</span>
                <p>{item.text}</p>
              </a>
              <button
                type='button'
                class={css.ciDone}
                data-done-catchup={item.id}
                title='Mark done'
                aria-label={`Mark done: ${item.text}`}
                onclick={asideBrowser.markCatchupDone}
              >
                ✓
              </button>
            </div>
          ))}
        </div>
        <p class={css.haEmpty} id='home-catchup-empty' hidden>
          All caught up — enjoy a quiet evening.
        </p>
      </div>

      <div class={css.haPanel} id='ha-panel-saved' hidden>
        <div class={css.haRowHead}>
          <span class={parentCss.label}>Bookmarks</span>
        </div>
        <div
          class={css.savedMiniList}
          id='home-saved-list'
          onclick={browser.handleSavedList}
        />
      </div>

      <section class={css.peopleBox}>
        <div class={css.haRowHead}>
          <span class={parentCss.label}>Around today</span>
          <span class={css.hpOptout}>Opt-out</span>
        </div>
        <div class={css.hpList}>
          {MEMBERS.map((m) => (
            <button
              type='button'
              class={css.hpChip}
              data-member-card={JSON.stringify(m)}
              onclick={browser.openMemberCard}
            >
              <img
                src={m.avatar}
                alt=''
                class={
                  m.illus
                    ? `${css.hpAvatar} ${parentCss.illus}`
                    : css.hpAvatar
                }
              />
              <span>{m.name.split(' ')[0]}</span>
            </button>
          ))}
          <span class={css.hpPrivate}>+14 quiet</span>
        </div>
      </section>
    </div>
  )
}
