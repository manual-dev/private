import { getContext } from '#context'
import { PULSE_ITEMS } from '../Pulse/data.ts'
import * as asideBrowser from './browser.ts'
import { CATCHUP_ITEMS, MEMBERS } from './data.ts'
import * as css from './style.css'

const DEFAULT_SAVED_IDS = ['p-news-1', 'p-blog-1']

function readHomeCookies(): { doneIds: Set<string>; savedIds: Set<string> } {
  const header = getContext().request.headers.get('cookie') ?? ''
  const cookies = header ? new Bun.CookieMap(header) : null
  const doneRaw = cookies?.get('home_done')
  const savedRaw = cookies?.get('home_saved')
  let doneIds = new Set<string>()
  let savedIds = new Set<string>(DEFAULT_SAVED_IDS)
  if (doneRaw) {
    try {
      const parsed = JSON.parse(decodeURIComponent(doneRaw))
      if (Array.isArray(parsed)) doneIds = new Set(parsed)
    } catch {}
  }
  if (savedRaw) {
    try {
      const parsed = JSON.parse(decodeURIComponent(savedRaw))
      if (Array.isArray(parsed)) savedIds = new Set(parsed)
    } catch {}
  }
  return { doneIds, savedIds }
}

export function AsideTabs() {
  const { doneIds, savedIds } = readHomeCookies()
  const remaining = CATCHUP_ITEMS.filter((item) => !doneIds.has(item.id)).length
  return (
    <div class={css.haTabs} role='tablist'>
      <button
        type='button'
        class={css.haTab}
        data-aside-tab='catchup'
        data-active='true'
        onclick={asideBrowser.selectAsideTab}
      >
        Catch up{' '}
        <span
          class={css.haBadge}
          id='home-catchup-badge'
          data-muted={remaining === 0 ? 'true' : 'false'}
        >
          {remaining}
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
          class={css.haBadge}
          data-muted={savedIds.size === 0 ? 'true' : 'false'}
          id='home-saved-badge'
        >
          {savedIds.size}
        </span>
      </button>
    </div>
  )
}

export function Aside() {
  const { doneIds, savedIds } = readHomeCookies()
  const remaining = CATCHUP_ITEMS.filter((item) => !doneIds.has(item.id)).length
  const savedItems = PULSE_ITEMS.filter((item) => savedIds.has(item.id))
  return (
    <div class={css.asideBody}>
      <div class={css.haPanel} id='ha-panel-catchup'>
        <div class={css.haRowHead}>
          <span class={css.label}>Private to you</span>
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
            <div
              class={css.catchupItem}
              data-catchup-id={item.id}
              hidden={doneIds.has(item.id)}
            >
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
        <p class={css.haEmpty} id='home-catchup-empty' hidden={remaining > 0}>
          All caught up — enjoy a quiet evening.
        </p>
      </div>

      <div class={css.haPanel} id='ha-panel-saved' hidden>
        <div class={css.haRowHead}>
          <span class={css.label}>Bookmarks</span>
        </div>
        <div
          class={css.savedMiniList}
          id='home-saved-list'
          onclick={asideBrowser.handleSavedList}
        >
          {savedItems.length > 0 ? (
            savedItems.map((item) => (
              <div class={css.savedMiniRow}>
                <a href={item.href}>
                  <strong>{item.title}</strong>
                  <span>{item.app}</span>
                </a>
                <button
                  type='button'
                  data-remove-saved={item.id}
                  aria-label='Remove bookmark'
                >
                  ×
                </button>
              </div>
            ))
          ) : (
            <p class={css.haEmpty}>
              Bookmark updates from the stream to keep them here.
            </p>
          )}
        </div>
      </div>

      <section class={css.peopleBox}>
        <div class={css.haRowHead}>
          <span class={css.label}>Around today</span>
          <span class={css.hpOptout}>Opt-out</span>
        </div>
        <div class={css.hpList}>
          {MEMBERS.map((m) => (
            <button
              type='button'
              class={css.hpChip}
              data-member-card={JSON.stringify(m)}
              onclick={asideBrowser.openMemberCard}
            >
              <img
                src={m.avatar}
                alt=''
                class={css.hpAvatar}
                data-illus={m.illus ? 'true' : undefined}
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
