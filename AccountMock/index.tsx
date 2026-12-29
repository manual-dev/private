import { Icon } from '#ui'
import { Window } from '../Window/index.tsx'
import {
  ACCOUNT_SECTIONS,
  AVATAR_PRESETS,
  DEFAULT_ACCOUNT,
  MAX_NOTE_LENGTH,
  TIMEZONES,
  WORKSPACE_STORAGE_GROUPS,
  serializeInitialData
} from './data.ts'

export const route = '/account'

export function AccountView() {
  const {
    profile,
    privacy,
    appearance,
    notifications,
    sessions,
    twoFactorEnabled
  } = DEFAULT_ACCOUNT
  const activeSection = ACCOUNT_SECTIONS[0]

  const sidebarHead = (
    <div class='ac-side-head'>
      <span class='ac-side-title'>Account</span>
      <button
        type='button'
        class='ac-icon-btn sm ac-mobile-only'
        data-window-close=''
        aria-label='Close account menu'
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const sidebar = (
    <div class='ac-side-body'>
      <div class='ac-side-identity'>
        <img
          id='ac-side-avatar'
          src={profile.avatar}
          alt={profile.name}
          referrerpolicy='no-referrer'
          class={
            profile.illustrated ? 'ac-avatar is-illus' : 'ac-avatar'
          }
        />
        <div class='ac-side-id-copy'>
          <strong id='ac-side-name'>{profile.name}</strong>
          <span id='ac-side-handle'>{profile.handle}</span>
        </div>
      </div>

      <nav
        class='ac-nav'
        aria-label='Account sections'
      >
        {ACCOUNT_SECTIONS.map((section, idx) => (
          <button
            type='button'
            class='ac-nav-btn'
            data-account-section={section.id}
            aria-current={idx === 0 ? 'page' : undefined}
          >
            <Icon
              name={section.icon}
              size={15}
            />
            <span>{section.label}</span>
          </button>
        ))}
      </nav>

      <div class='ac-side-foot'>
        <p class='ac-side-note'>
          No follower counts, heatmaps, or hidden profiles. Saved
          locally in your browser.
        </p>
        <a
          href='/wiki'
          class='ac-side-link'
        >
          <span>Privacy handbook</span>
          <Icon
            name='arrow-up-right'
            size={12}
          />
        </a>
      </div>
    </div>
  )

  const topbar = (
    <div class='ac-topbar'>
      <div class='ac-topbar-left'>
        <button
          type='button'
          class='ac-icon-btn ac-mobile-sidebar-btn'
          data-window-toggle='sidebar'
          aria-label='Open account sections'
        >
          <Icon
            name='sidebar-simple'
            size={16}
          />
        </button>
        <div class='ac-heading-group'>
          <h1 id='ac-top-title'>{activeSection.label}</h1>
          <span
            class='ac-top-sub'
            id='ac-top-sub'
          >
            {activeSection.description}
          </span>
        </div>
      </div>

      <div class='ac-topbar-right'>
        <span
          class='ac-dirty-pill'
          id='ac-dirty-pill'
          hidden
        >
          Unsaved
        </span>
        <button
          type='button'
          class='ac-ghost-btn ac-copy-handle-btn'
          data-copy-handle=''
        >
          <Icon
            name='copy'
            size={13}
          />
          <span>Copy handle</span>
        </button>
        <button
          type='button'
          class='ac-icon-btn ac-mobile-aside-btn'
          data-window-toggle='aside'
          aria-label='Preview member card'
        >
          <Icon
            name='list'
            size={16}
          />
        </button>
        <button
          type='submit'
          form='ac-profile-form'
          class='ac-primary-btn'
          id='ac-save-top-btn'
          disabled
        >
          Save changes
        </button>
      </div>
    </div>
  )

  const asideHead = (
    <div class='ac-aside-head'>
      <span>Compact card preview</span>
      <button
        type='button'
        class='ac-icon-btn sm ac-mobile-only'
        data-window-close=''
        aria-label='Close card preview'
      >
        <Icon
          name='x'
          size={14}
        />
      </button>
    </div>
  )

  const aside = (
    <div class='ac-aside-body'>
      <div
        class='ac-card-preview'
        id='ac-card-preview'
      >
        <div class='ac-cp-top'>
          <img
            src={profile.avatar}
            alt={profile.name}
            referrerpolicy='no-referrer'
            class={
              profile.illustrated
                ? 'ac-avatar lg is-illus'
                : 'ac-avatar lg'
            }
          />
          <div class='ac-cp-id'>
            <strong>{profile.name}</strong>
            <span>
              {profile.handle} · {profile.role}
            </span>
          </div>
        </div>
        <p class='ac-cp-note'>{profile.note}</p>
        <div class='ac-cp-meta'>
          <span>City hidden</span>
          <span aria-hidden='true'>·</span>
          <span>Joined {profile.joined}</span>
        </div>
        <div class='ac-cp-foot'>
          <span>Opt-out compact card</span>
          <span class='ac-status-dot is-on'>Visible</span>
        </div>
      </div>

      <section class='ac-aside-sec'>
        <h3 class='ac-section-kicker'>Account snapshot</h3>
        <div class='ac-kv-list'>
          <div class='ac-kv-row'>
            <span>Joined</span>
            <strong>{profile.joined}</strong>
          </div>
          <div class='ac-kv-row'>
            <span>Directory</span>
            <strong id='ac-sum-dir'>
              {privacy.showInDirectory ? 'Listed' : 'Hidden'}
            </strong>
          </div>
          <div class='ac-kv-row'>
            <span>Two-factor</span>
            <strong id='ac-sum-2fa'>
              {twoFactorEnabled ? 'Enabled' : 'Off'}
            </strong>
          </div>
          <div class='ac-kv-row'>
            <span>Sessions</span>
            <strong id='ac-sum-sessions'>
              {sessions.length} active
            </strong>
          </div>
          <div class='ac-kv-row'>
            <span>Theme</span>
            <strong id='ac-sum-theme'>espresso</strong>
          </div>
        </div>
      </section>

      <section class='ac-aside-sec ac-aside-actions'>
        <button
          type='button'
          class='ac-ghost-btn ac-full'
          id='ac-aside-theme-btn'
        >
          <Icon
            name='palette'
            size={14}
          />
          <span>Open theme picker (T)</span>
        </button>
        <button
          type='button'
          class='ac-ghost-btn ac-full'
          id='ac-aside-export-btn'
        >
          <Icon
            name='download-simple'
            size={14}
          />
          <span>Export account JSON</span>
        </button>
      </section>
    </div>
  )

  return (
    <div
      class='account'
      id='account'
      data-section='profile'
    >
      <div
        id='account-payload'
        hidden
        data-json={serializeInitialData()}
      />

      <Window
        sidebarHead={sidebarHead}
        sidebar={sidebar}
        topbar={topbar}
        asideHead={asideHead}
        aside={aside}
      >
        <div class='ac-stage'>
          <div class='ac-column'>
            <section
              class='ac-panel'
              id='ac-sec-profile'
            >
              <form
                id='ac-profile-form'
                class='ac-form'
              >
                <div class='ac-group'>
                  <div class='ac-group-head'>
                    <h2>Identity</h2>
                    <p>
                      Shown on your compact card in Forum, Chat,
                      Events, Hangouts, and Marketplace.
                    </p>
                  </div>

                  <div class='ac-field'>
                    <span class='ac-field-label'>Avatar</span>
                    <div class='ac-avatar-picks'>
                      {AVATAR_PRESETS.map((preset) => (
                        <button
                          type='button'
                          class='ac-av-pick'
                          data-avatar-src={preset.src}
                          data-avatar-illus={
                            preset.illustrated ? 'true' : 'false'
                          }
                          aria-pressed={
                            preset.src === profile.avatar
                              ? 'true'
                              : 'false'
                          }
                          aria-label={`Use ${preset.label} avatar`}
                          title={preset.label}
                        >
                          <img
                            src={preset.src}
                            alt=''
                            referrerpolicy='no-referrer'
                            class={
                              preset.illustrated ? 'is-illus' : ''
                            }
                          />
                        </button>
                      ))}
                    </div>
                    <input
                      id='ac-in-avatar-url'
                      type='url'
                      placeholder='Or paste a custom https:// image URL'
                      autocomplete='off'
                    />
                  </div>

                  <div class='ac-field-2'>
                    <div class='ac-field'>
                      <label for='ac-in-name'>Display name</label>
                      <input
                        id='ac-in-name'
                        type='text'
                        required
                        maxlength='60'
                        value={profile.name}
                      />
                    </div>
                    <div class='ac-field'>
                      <label for='ac-in-handle'>Handle</label>
                      <input
                        id='ac-in-handle'
                        type='text'
                        required
                        maxlength='25'
                        value={profile.handle}
                        autocomplete='off'
                      />
                    </div>
                  </div>

                  <div class='ac-field'>
                    <label for='ac-in-role'>Community role</label>
                    <input
                      id='ac-in-role'
                      type='text'
                      maxlength='40'
                      value={profile.role}
                      placeholder='e.g. Editor, Designer, Maintainer'
                    />
                  </div>

                  <div class='ac-field'>
                    <div class='ac-label-row'>
                      <label for='ac-in-note'>One-line note</label>
                      <span
                        class='ac-char-count'
                        id='ac-note-count'
                      >
                        {profile.note.length}/{MAX_NOTE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id='ac-in-note'
                      rows={2}
                      maxlength={String(MAX_NOTE_LENGTH)}
                      placeholder='Optional brief line about what you are working on…'
                    >
                      {profile.note}
                    </textarea>
                  </div>
                </div>

                <div class='ac-group'>
                  <div class='ac-group-head'>
                    <h2>Location &amp; clock</h2>
                    <p>
                      Only visible on your card if you enable city
                      visibility under Privacy.
                    </p>
                  </div>

                  <div class='ac-field-2'>
                    <div class='ac-field'>
                      <label for='ac-in-city'>City</label>
                      <input
                        id='ac-in-city'
                        type='text'
                        maxlength='48'
                        value={profile.city}
                        placeholder='Optional city'
                      />
                    </div>
                    <div class='ac-field'>
                      <label for='ac-in-tz'>Timezone</label>
                      <select id='ac-in-tz'>
                        {TIMEZONES.map((tz) => (
                          <option
                            value={tz}
                            selected={tz === profile.tz}
                          >
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <p
                  class='ac-error'
                  id='ac-profile-error'
                  role='alert'
                  hidden
                />

                <div class='ac-form-foot'>
                  <button
                    type='button'
                    class='ac-ghost-btn'
                    id='ac-discard-btn'
                    disabled
                  >
                    Discard changes
                  </button>
                  <button
                    type='submit'
                    class='ac-primary-btn'
                  >
                    Save profile
                  </button>
                </div>
              </form>
            </section>

            <section
              class='ac-panel'
              id='ac-sec-privacy'
              hidden
            >
              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Visibility &amp; consent</h2>
                  <p>
                    Changes save automatically. Opting out never
                    blocks reading, replying, or attending.
                  </p>
                </div>

                <label class='ac-setting-row'>
                  <div>
                    <strong>
                      Show my card in member directories
                    </strong>
                    <span>
                      When off, you stay hidden from lists while still
                      counting toward event seats privately.
                    </span>
                  </div>
                  <input
                    id='ac-priv-directory'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.showInDirectory}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>
                      Include city &amp; timezone on card
                    </strong>
                    <span>
                      Off by default so newcomers never have to scrub
                      location fields on day one.
                    </span>
                  </div>
                  <input
                    id='ac-priv-city'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.showCity}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>
                      List me on event attendee sheets by default
                    </strong>
                    <span>
                      You can still override visibility individually
                      on every RSVP.
                    </span>
                  </div>
                  <input
                    id='ac-priv-events'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.showOnEvents}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Anonymous Q&amp;A by default</strong>
                    <span>
                      Pre-check anonymous posting on event and
                      townhall question forms.
                    </span>
                  </div>
                  <input
                    id='ac-priv-anon-qa'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.anonQa}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Auto-veil spoilers in Hangouts</strong>
                    <span>
                      Blur spoiler-marked lounge messages until
                      clicked.
                    </span>
                  </div>
                  <input
                    id='ac-priv-spoilers'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.autoVeilSpoilers}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Read receipts in Chat</strong>
                    <span>
                      Off keeps conversations calm without tracking
                      when you glanced at a thread.
                    </span>
                  </div>
                  <input
                    id='ac-priv-receipts'
                    type='checkbox'
                    class='ac-switch'
                    checked={privacy.readReceipts}
                  />
                </label>
              </div>

              <div class='ac-callout'>
                <Icon
                  name='check-circle'
                  size={16}
                />
                <div>
                  <strong>What Tempo leaves out</strong>
                  <p>
                    No public follower counts, contribution heatmaps,
                    last-seen timestamps, or cross-app activity
                    dossiers are collected or displayed.
                  </p>
                </div>
              </div>
            </section>

            <section
              class='ac-panel'
              id='ac-sec-appearance'
              hidden
            >
              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Workspace theme</h2>
                  <p>
                    Themes, favorites, and soft backdrop glow live in
                    the isolated rail picker (press <code>T</code>{' '}
                    anywhere).
                  </p>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Active preset</strong>
                    <span id='ac-active-theme'>
                      espresso · dark mode
                    </span>
                  </div>
                  <button
                    type='button'
                    class='ac-ghost-btn'
                    id='ac-open-themes-btn'
                  >
                    <Icon
                      name='palette'
                      size={14}
                    />
                    <span>Browse 59 themes</span>
                  </button>
                </div>
              </div>

              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Reading defaults</h2>
                  <p>
                    Stored locally for your preferred reading rhythm
                    across long-form views.
                  </p>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Reading typeface</strong>
                    <span>
                      Choose crisp sans-serif or editorial serif
                      prose.
                    </span>
                  </div>
                  <div
                    class='ac-seg'
                    role='group'
                    aria-label='Reading typeface'
                  >
                    <button
                      type='button'
                      class='ac-seg-btn'
                      data-pref-font='sans'
                      aria-pressed={
                        appearance.readingFont === 'sans'
                          ? 'true'
                          : 'false'
                      }
                    >
                      <Icon
                        name='text-aa'
                        size={13}
                      />
                      <span>Sans</span>
                    </button>
                    <button
                      type='button'
                      class='ac-seg-btn'
                      data-pref-font='serif'
                      aria-pressed={
                        appearance.readingFont === 'serif'
                          ? 'true'
                          : 'false'
                      }
                    >
                      Serif
                    </button>
                  </div>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Interface density</strong>
                    <span>
                      Tighter spacing fits more rows per screen in
                      lists and threads.
                    </span>
                  </div>
                  <div
                    class='ac-seg'
                    role='group'
                    aria-label='Interface density'
                  >
                    <button
                      type='button'
                      class='ac-seg-btn'
                      data-pref-density='comfortable'
                      aria-pressed={
                        appearance.density === 'comfortable'
                          ? 'true'
                          : 'false'
                      }
                    >
                      Comfortable
                    </button>
                    <button
                      type='button'
                      class='ac-seg-btn'
                      data-pref-density='compact'
                      aria-pressed={
                        appearance.density === 'compact'
                          ? 'true'
                          : 'false'
                      }
                    >
                      Compact
                    </button>
                  </div>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Reduced motion</strong>
                    <span>
                      Follows your operating system accessibility
                      setting automatically.
                    </span>
                  </div>
                  <span
                    class='ac-mono-badge'
                    id='ac-motion-status'
                  >
                    Standard
                  </span>
                </div>
              </div>
            </section>

            <section
              class='ac-panel'
              id='ac-sec-notifications'
              hidden
            >
              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Alerts</h2>
                  <p>
                    Only actionable notes — no streak reminders or
                    engagement nudges.
                  </p>
                </div>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Direct mentions &amp; replies</strong>
                    <span>
                      Notify when someone replies directly to your
                      thread or mentions your handle.
                    </span>
                  </div>
                  <input
                    id='ac-notif-mentions'
                    type='checkbox'
                    class='ac-switch'
                    checked={notifications.mentions}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Event reminders</strong>
                    <span>
                      One gentle notice 1 hour before RSVP’d
                      gatherings.
                    </span>
                  </div>
                  <input
                    id='ac-notif-events'
                    type='checkbox'
                    class='ac-switch'
                    checked={notifications.eventReminders}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Watch party openings</strong>
                    <span>
                      Alert when a saved Hangouts screening room goes
                      live.
                    </span>
                  </div>
                  <input
                    id='ac-notif-hangouts'
                    type='checkbox'
                    class='ac-switch'
                    checked={notifications.hangoutsLive}
                  />
                </label>

                <label class='ac-setting-row'>
                  <div>
                    <strong>Wiki review nudges</strong>
                    <span>
                      Quarterly note when a handbook guide you own
                      crosses 90 days.
                    </span>
                  </div>
                  <input
                    id='ac-notif-wiki'
                    type='checkbox'
                    class='ac-switch'
                    checked={notifications.wikiReviews}
                  />
                </label>
              </div>

              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Digest &amp; quiet hours</h2>
                  <p>
                    Batch reading updates once a week and mute pings
                    overnight.
                  </p>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <label for='ac-notif-digest'>
                      Weekly digest cadence
                    </label>
                    <span>
                      Delivered as a single plain-text summary.
                    </span>
                  </div>
                  <select
                    id='ac-notif-digest'
                    class='ac-select'
                  >
                    <option
                      value='off'
                      selected={notifications.digest === 'off'}
                    >
                      Off
                    </option>
                    <option
                      value='friday'
                      selected={notifications.digest === 'friday'}
                    >
                      Friday morning roundup
                    </option>
                    <option
                      value='sunday'
                      selected={notifications.digest === 'sunday'}
                    >
                      Sunday slow-read edition
                    </option>
                  </select>
                </div>

                <div class='ac-field-2'>
                  <div class='ac-field'>
                    <label for='ac-quiet-start'>
                      Quiet hours start
                    </label>
                    <input
                      id='ac-quiet-start'
                      type='time'
                      value={notifications.quietStart}
                    />
                  </div>
                  <div class='ac-field'>
                    <label for='ac-quiet-end'>Quiet hours end</label>
                    <input
                      id='ac-quiet-end'
                      type='time'
                      value={notifications.quietEnd}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section
              class='ac-panel'
              id='ac-sec-security'
              hidden
            >
              <form
                id='ac-email-form'
                class='ac-group'
              >
                <div class='ac-group-head'>
                  <h2>Email address</h2>
                  <p>
                    Used only for sign-in links and optional weekly
                    digests.
                  </p>
                </div>
                <div class='ac-inline-row'>
                  <input
                    id='ac-in-email'
                    type='email'
                    required
                    value={profile.email}
                    aria-label='Email address'
                  />
                  <button
                    type='submit'
                    class='ac-ghost-btn'
                  >
                    Update email
                  </button>
                </div>
                <p
                  class='ac-error'
                  id='ac-email-error'
                  role='alert'
                  hidden
                />
              </form>

              <form
                id='ac-pw-form'
                class='ac-group'
              >
                <div class='ac-group-head'>
                  <h2>Change password</h2>
                  <p>
                    Validated locally as a UI mock — never sent over
                    the network.
                  </p>
                </div>
                <div class='ac-field'>
                  <label for='ac-pw-current'>Current password</label>
                  <input
                    id='ac-pw-current'
                    type='password'
                    autocomplete='current-password'
                    placeholder='••••••••'
                  />
                </div>
                <div class='ac-field-2'>
                  <div class='ac-field'>
                    <label for='ac-pw-next'>New password</label>
                    <input
                      id='ac-pw-next'
                      type='password'
                      autocomplete='new-password'
                      placeholder='At least 8 characters'
                    />
                  </div>
                  <div class='ac-field'>
                    <label for='ac-pw-confirm'>
                      Confirm password
                    </label>
                    <input
                      id='ac-pw-confirm'
                      type='password'
                      autocomplete='new-password'
                      placeholder='Repeat new password'
                    />
                  </div>
                </div>
                <p
                  class='ac-error'
                  id='ac-pw-error'
                  role='alert'
                  hidden
                />
                <div class='ac-form-foot'>
                  <span class='ac-hint'>
                    Use a password manager or passphrase.
                  </span>
                  <button
                    type='submit'
                    class='ac-primary-btn'
                  >
                    Update password
                  </button>
                </div>
              </form>

              <div class='ac-group'>
                <div class='ac-group-head'>
                  <h2>Two-factor authentication</h2>
                  <p>
                    Keep recovery codes somewhere offline in case you
                    lose access to your device.
                  </p>
                </div>
                <label class='ac-setting-row'>
                  <div>
                    <strong>
                      Require authenticator code on sign-in
                    </strong>
                    <span>
                      Recommended for community stewards and
                      moderators.
                    </span>
                  </div>
                  <input
                    id='ac-sec-2fa'
                    type='checkbox'
                    class='ac-switch'
                    checked={twoFactorEnabled}
                  />
                </label>
                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Recovery codes</strong>
                    <span>
                      6 single-use backup codes generated locally.
                    </span>
                  </div>
                  <button
                    type='button'
                    class='ac-ghost-btn'
                    id='ac-recovery-btn'
                  >
                    View recovery codes
                  </button>
                </div>
              </div>

              <div class='ac-group'>
                <div class='ac-group-head-row'>
                  <div class='ac-group-head'>
                    <h2>Active sessions</h2>
                    <p>
                      Devices currently signed in to this account.
                    </p>
                  </div>
                  <button
                    type='button'
                    class='ac-ghost-btn'
                    id='ac-signout-others-btn'
                  >
                    Sign out others
                  </button>
                </div>
                <div
                  class='ac-session-list'
                  id='ac-sessions-list'
                />
              </div>
            </section>

            <section
              class='ac-panel'
              id='ac-sec-data'
              hidden
            >
              <div class='ac-group'>
                <div class='ac-group-head-row'>
                  <div class='ac-group-head'>
                    <h2>Portable export</h2>
                    <p>
                      Download your account settings and preferences
                      as readable JSON anytime.
                    </p>
                  </div>
                  <button
                    type='button'
                    class='ac-primary-btn'
                    id='ac-export-btn'
                  >
                    <Icon
                      name='download-simple'
                      size={14}
                    />
                    <span>Download JSON</span>
                  </button>
                </div>
              </div>

              <div class='ac-group'>
                <div class='ac-group-head-row'>
                  <div class='ac-group-head'>
                    <h2>Local workspace storage</h2>
                    <p>
                      Live byte counts for browser state stored across
                      each space.
                    </p>
                  </div>
                  <span
                    class='ac-mono-badge'
                    id='ac-storage-total'
                  >
                    0 B
                  </span>
                </div>
                <div
                  class='ac-storage-list'
                  id='ac-storage-list'
                >
                  {WORKSPACE_STORAGE_GROUPS.map((group) => (
                    <div class='ac-storage-row'>
                      <div>
                        <strong>{group.label}</strong>
                        <span>
                          {group.keys.length === 1
                            ? group.keys[0]
                            : `${group.keys.length} keys`}
                        </span>
                      </div>
                      <div class='ac-storage-right'>
                        <span class='ac-storage-size'>0 B</span>
                        <button
                          type='button'
                          class='ac-ghost-btn sm'
                          data-reset-storage={group.id}
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div class='ac-group is-danger'>
                <div class='ac-group-head'>
                  <h2>Danger zone</h2>
                  <p>
                    Clear your account mock state or simulate deleting
                    this account cleanly.
                  </p>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Reset account settings</strong>
                    <span>
                      Restore default profile, privacy toggles, and
                      sessions.
                    </span>
                  </div>
                  <button
                    type='button'
                    class='ac-ghost-btn'
                    id='ac-reset-account-btn'
                  >
                    <Icon
                      name='arrow-counter-clockwise'
                      size={14}
                    />
                    <span>Reset defaults</span>
                  </button>
                </div>

                <div class='ac-setting-row is-action'>
                  <div>
                    <strong>Delete account</strong>
                    <span>
                      Clears local account data immediately with no
                      cooling-off tricks.
                    </span>
                  </div>
                  <button
                    type='button'
                    class='ac-ghost-btn ac-danger'
                    id='ac-open-delete-btn'
                  >
                    <Icon
                      name='trash'
                      size={14}
                    />
                    <span>Delete account</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </Window>

      <div
        class='ac-modal-scrim'
        id='ac-recovery-modal'
        hidden
      >
        <div
          class='ac-modal'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ac-recovery-title'
        >
          <header class='ac-modal-head'>
            <h2 id='ac-recovery-title'>Recovery codes</h2>
            <button
              type='button'
              class='ac-icon-btn sm'
              data-close-recovery=''
              aria-label='Close recovery codes'
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='ac-modal-body'>
            <p class='ac-modal-copy'>
              Each code works once if you lose access to your
              authenticator device.
            </p>
            <div
              class='ac-codes-grid'
              id='ac-recovery-list'
            />
          </div>
          <footer class='ac-modal-foot'>
            <button
              type='button'
              class='ac-ghost-btn'
              data-close-recovery=''
            >
              Done
            </button>
            <button
              type='button'
              class='ac-primary-btn'
              id='ac-copy-recovery-btn'
            >
              <Icon
                name='copy'
                size={14}
              />
              <span>Copy all</span>
            </button>
          </footer>
        </div>
      </div>

      <div
        class='ac-modal-scrim'
        id='ac-delete-modal'
        hidden
      >
        <form
          class='ac-modal'
          id='ac-delete-form'
          role='dialog'
          aria-modal='true'
          aria-labelledby='ac-delete-title'
        >
          <header class='ac-modal-head'>
            <h2 id='ac-delete-title'>Delete account</h2>
            <button
              type='button'
              class='ac-icon-btn sm'
              data-close-delete=''
              aria-label='Cancel account deletion'
            >
              <Icon
                name='x'
                size={15}
              />
            </button>
          </header>
          <div class='ac-modal-body'>
            <div class='ac-callout is-warn'>
              <Icon
                name='warning-circle'
                size={16}
              />
              <div>
                <strong>Permanent in production</strong>
                <p>
                  This UI mock resets your local account state to
                  defaults and removes saved preferences.
                </p>
              </div>
            </div>
            <div class='ac-field'>
              <label for='ac-delete-confirm-input'>
                Type{' '}
                <code id='ac-delete-expected'>{profile.handle}</code>{' '}
                to confirm
              </label>
              <input
                id='ac-delete-confirm-input'
                type='text'
                autocomplete='off'
                placeholder={profile.handle}
              />
            </div>
          </div>
          <footer class='ac-modal-foot'>
            <button
              type='button'
              class='ac-ghost-btn'
              data-close-delete=''
            >
              Cancel
            </button>
            <button
              type='submit'
              class='ac-primary-btn ac-danger-fill'
              id='ac-delete-submit-btn'
              disabled
            >
              Delete account
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default AccountView
