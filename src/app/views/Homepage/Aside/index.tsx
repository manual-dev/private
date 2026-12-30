import { Avatar } from '#ui'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export async function AsideTabs() {
  const [catchupItems, doneIds, savedIds] = await Promise.all([
    api.listCatchupItems(),
    api.listHomeDoneIds(),
    api.listHomeSavedIds()
  ])
  const remaining = catchupItems.filter(
    (item) => !doneIds.has(item.id)
  ).length

  return (
    <div
      class={css.haTabs}
      role='tablist'
    >
      <button
        type='button'
        class={css.haTab}
        data-aside-tab='catchup'
        data-active='true'
        onclick={browser.selectAsideTab}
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
        onclick={browser.selectAsideTab}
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

export async function Aside() {
  const [catchupItems, doneIds, savedIds, pulseItems, members] =
    await Promise.all([
      api.listCatchupItems(),
      api.listHomeDoneIds(),
      api.listHomeSavedIds(),
      api.listSavedPulseItems(),
      api.listHomeMembers()
    ])
  const visibleCatchup = catchupItems.filter(
    (item) => !doneIds.has(item.id)
  )
  const savedItems = pulseItems.filter((item) =>
    savedIds.has(item.id)
  )
  const allCatchupIds = catchupItems.map((item) => item.id).join(',')

  return (
    <div class={css.asideBody}>
      <div
        class={css.haPanel}
        id='ha-panel-catchup'
      >
        <div class={css.haRowHead}>
          <span class={css.label}>Private to you</span>
          <button
            action={api.clearHomeCatchup}
            data={{ itemIds: allCatchupIds }}
            class={css.haLinkBtn}
          >
            Mark all done
          </button>
        </div>
        <div
          class={css.catchupList}
          id='home-catchup-list'
        >
          {visibleCatchup.map((item) => (
            <div
              class={css.catchupItem}
              data-catchup-id={item.id}
            >
              <a
                href={item.href}
                class={css.ciMain}
              >
                <span class={css.ciApp}>{item.app}</span>
                <span class={css.ciTime}>{item.time}</span>
                <p>{item.text}</p>
              </a>
              <button
                action={api.markHomeCatchupDone}
                data={{ itemId: item.id }}
                class={css.ciDone}
                title='Mark done'
                aria-label={`Mark done: ${item.text}`}
              >
                ✓
              </button>
            </div>
          ))}
        </div>
        <p
          class={css.haEmpty}
          id='home-catchup-empty'
          hidden={visibleCatchup.length > 0}
        >
          All caught up — enjoy a quiet evening.
        </p>
      </div>

      <div
        class={css.haPanel}
        id='ha-panel-saved'
        hidden
      >
        <div class={css.haRowHead}>
          <span class={css.label}>Bookmarks</span>
        </div>
        <div
          class={css.savedMiniList}
          id='home-saved-list'
        >
          {savedItems.length > 0 ? (
            savedItems.map((item) => (
              <div class={css.savedMiniRow}>
                <a href={item.href}>
                  <strong>{item.title}</strong>
                  <span>{item.app}</span>
                </a>
                <button
                  action={api.toggleHomeSaved}
                  data={{ itemId: item.id }}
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
          {members.map((m) => (
            <a
              href={`/u/${encodeURIComponent(m.id)}`}
              class={css.hpChip}
            >
              <Avatar
                src={m.avatar}
                alt={m.name}
                size={22}
                class={css.hpAvatar}
                data-illus={m.illus ? 'true' : undefined}
              />
              <span>{m.name.split(' ')[0]}</span>
            </a>
          ))}
          <span class={css.hpPrivate}>+14 quiet</span>
        </div>
      </section>
    </div>
  )
}
