import * as browser from './browser.ts'
import * as css from './style.css'

export function PrefsPopover({
  me,
  compact
}: {
  me: { name: string; handle: string; role: string; avatar: string }
  compact: boolean
}) {
  return (
    <div
      class={css.popover}
      data-kind='prefs'
      id='hg-prefs-popover'
      hidden
      role='dialog'
      aria-label='Preferences and privacy'
      onload={browser.setupPrefsPopover}
    >
      <div class={css.popHead}>
        <strong>Room preferences</strong>
        <span>Local only</span>
      </div>
      <div class={css.popMe}>
        <img
          src={me.avatar}
          alt={me.name}
          referrerPolicy='no-referrer'
          class={css.memberPortrait}
        />
        <div>
          <strong>{me.name}</strong>
          <span>
            {me.handle} · {me.role}
          </span>
        </div>
      </div>
      <label class={css.toggleRow}>
        <span>Show my presence card</span>
        <input
          type='checkbox'
          id='hg-pref-show-card'
          checked
        />
      </label>
      <label class={css.toggleRow}>
        <span>Floating emoji bursts</span>
        <input
          type='checkbox'
          id='hg-pref-bursts'
          checked
        />
      </label>
      <label class={css.toggleRow}>
        <span>Compact chat spacing</span>
        <input
          type='checkbox'
          id='hg-pref-compact-chat'
          checked={compact}
          onchange={browser.toggleCompactPref}
        />
      </label>
      <label class={css.toggleRow}>
        <span>Auto-veil spoiler messages</span>
        <input
          type='checkbox'
          id='hg-pref-spoilers'
          checked
        />
      </label>
    </div>
  )
}
