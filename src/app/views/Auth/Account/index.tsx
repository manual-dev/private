import { getContext } from '#context'
import { readThemePreferences } from '#sense'
import { Avatar, Form, Head, Icon } from '#ui'
import { getCurrentUser, getUserActivity } from '../../../lib/auth.ts'
import Shell from '../../Shell/index.tsx'
import {
  Window,
  WindowContext,
  WindowHeader,
  WindowSidebar
} from '../../Window/index.tsx'
import * as api from './api.ts'
import * as browser from './browser.ts'
import * as css from './style.css'

export const route = '/account'

const SAVED_MESSAGES: Record<string, string> = {
  avatar: 'Avatar updated.',
  banner: 'Banner updated.',
  profile: 'Profile settings saved.',
  privacy: 'Privacy defaults saved.',
  notifications: 'Notification preferences saved.',
  password: 'Password updated.',
  sessions: 'Signed out of all other sessions.'
}

export default async function AccountView() {
  const { request } = getContext()
  const url = new URL(request.url)
  const savedKey = url.searchParams.get('saved') ?? ''
  const savedMessage = SAVED_MESSAGES[savedKey]
  const error = url.searchParams.get('error')
  const user = await getCurrentUser()

  if (!user) {
    return (
      <Shell>
        <Head>
          <title>Account · dforum</title>
        </Head>
        <Window header={<WindowHeader title='Account' />}>
          <div class={css.stage}>
            <div class={css.column}>
              <div class={css.card}>
                <div class={css.cardHead}>
                  <h2>Not signed in</h2>
                  <p>
                    Sign in or create a local account to manage your
                    profile, privacy, notifications, security, and
                    active sessions.
                  </p>
                </div>
                <div class={css.actionsRow}>
                  <a
                    href='/login'
                    class={css.actionPrimary}
                  >
                    Sign in
                  </a>
                  <a
                    href='/register'
                    class={css.actionGhost}
                  >
                    Create account
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Window>
      </Shell>
    )
  }

  const activity = await getUserActivity(user.id)
  const prefs = readThemePreferences(
    request.headers.get('cookie') ?? ''
  )
  const activeSection = api.ACCOUNT_SECTIONS[0]
  const totalContributions =
    activity.forumThreads +
    activity.forumReplies +
    activity.socialPosts +
    activity.blogPosts +
    activity.eventsHosted +
    activity.marketplaceListings +
    activity.wikiPages
  const exportPayload = JSON.stringify(
    {
      profile: {
        id: user.id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        role: user.role,
        bio: user.bio,
        location: user.location,
        tz: user.tz,
        website: user.website,
        presence: user.presence,
        mood: user.mood,
        joined: user.joined
      },
      privacy: {
        showInDirectory: user.show_in_directory === 1,
        showCity: user.show_city === 1,
        autoVeilSpoilers: user.auto_veil_spoilers === 1,
        readReceipts: user.read_receipts === 1
      },
      notifications: {
        mentions: user.notify_mentions === 1,
        events: user.notify_events === 1,
        wiki: user.notify_wiki === 1
      },
      activity
    },
    null,
    2
  )

  return (
    <Shell>
      <Head>
        <title>Account · dforum</title>
      </Head>
      <div
        class={css.account}
        id='account'
        data-section='profile'
      >
        <div
          id='account-export-data'
          hidden
          data-json={exportPayload}
        />

        <Window
          sidebar={
            <WindowSidebar
              label='Account sections'
              title='Account'
              footer={
                <div class={css.sideFoot}>
                  <p class={css.sideNote}>
                    Backed by SurrealDB with Argon2id passwords and
                    signed sessions.
                  </p>
                  <a
                    href='/wiki'
                    class={css.sideLink}
                  >
                    <span>Privacy handbook</span>
                    <Icon
                      name='arrow-up-right'
                      size={12}
                    />
                  </a>
                </div>
              }
            >
              <div class={css.sideBody}>
                <div class={css.sideIdentity}>
                  <Avatar
                    id='ac-side-avatar'
                    src={user.avatar}
                    alt={user.name}
                    size={34}
                    referrerPolicy='no-referrer'
                    class={css.portrait}
                  />
                  <div class={css.sideIdCopy}>
                    <strong id='ac-side-name'>{user.name}</strong>
                    <span id='ac-side-handle'>{user.handle}</span>
                  </div>
                </div>

                <nav
                  class={css.nav}
                  aria-label='Account sections'
                >
                  {api.ACCOUNT_SECTIONS.map((section, idx) => (
                    <button
                      type='button'
                      class={css.navBtn}
                      data-account-section={section.id}
                      data-section-label={section.label}
                      data-section-desc={section.description}
                      aria-current={idx === 0 ? 'page' : undefined}
                      onclick={browser.selectSection}
                    >
                      <Icon
                        name={section.icon}
                        size={15}
                      />
                      <span>{section.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </WindowSidebar>
          }
          header={
            <WindowHeader
              title={activeSection.label}
              titleId='ac-top-title'
              actions={
                <div class={css.topbarRight}>
                  <span
                    class={css.dirtyPill}
                    id='ac-dirty-pill'
                    hidden
                  >
                    Unsaved
                  </span>
                  <button
                    type='button'
                    class={css.actionGhost}
                    data-copy-handle={user.handle}
                    onclick={browser.copyHandle}
                  >
                    <Icon
                      name='copy'
                      size={13}
                    />
                    <span>Copy handle</span>
                  </button>
                  <button
                    type='submit'
                    form='ac-profile-form'
                    class={css.actionPrimary}
                    id='ac-save-top-btn'
                    disabled
                  >
                    Save changes
                  </button>
                </div>
              }
            >
              <span
                class={css.topSub}
                id='ac-top-sub'
              >
                {activeSection.description}
              </span>
            </WindowHeader>
          }
          context={
            <WindowContext
              label='Compact card preview'
              title='Card preview'
            >
              <div class={css.asideBody}>
                <div
                  class={css.cardPreview}
                  id='ac-card-preview'
                >
                  <div class={css.cpTop}>
                    <Avatar
                      id='ac-cp-avatar'
                      src={user.avatar}
                      alt={user.name}
                      size={46}
                      referrerPolicy='no-referrer'
                      class={css.portrait}
                      data-size='lg'
                    />
                    <div class={css.cpId}>
                      <strong id='ac-cp-name'>{user.name}</strong>
                      <span>
                        {user.handle} · {user.role}
                      </span>
                    </div>
                  </div>
                  <p
                    class={css.cpNote}
                    id='ac-cp-note'
                  >
                    {user.mood || user.bio || 'No status note yet.'}
                  </p>
                  <div class={css.cpMeta}>
                    <span id='ac-cp-city'>
                      {user.show_city === 1 && user.location
                        ? user.location
                        : 'City hidden'}
                    </span>
                    <span aria-hidden='true'>·</span>
                    <span>Joined {user.joined}</span>
                  </div>
                  <div class={css.cpFoot}>
                    <span>
                      {user.show_in_directory === 1
                        ? 'Listed'
                        : 'Hidden'}
                    </span>
                    <span class={css.statusDot}>{user.presence}</span>
                  </div>
                </div>

                <section class={css.asideSec}>
                  <h3 class={css.sectionKicker}>Account snapshot</h3>
                  <div class={css.kvList}>
                    <div class={css.kvRow}>
                      <span>Joined</span>
                      <strong>{user.joined}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Directory</span>
                      <strong>
                        {user.show_in_directory === 1
                          ? 'Listed'
                          : 'Hidden'}
                      </strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Sessions</span>
                      <strong>
                        {activity.activeSessions} active
                      </strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Contributions</span>
                      <strong>{totalContributions}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Theme</span>
                      <strong>{prefs.active.id}</strong>
                    </div>
                  </div>
                </section>

                <section
                  class={css.asideSec}
                  data-layout='actions'
                >
                  <a
                    href='/themes'
                    class={css.actionGhost}
                    data-full='true'
                  >
                    <Icon
                      name='palette'
                      size={14}
                    />
                    <span>Open theme picker</span>
                  </a>
                  <button
                    type='button'
                    class={css.actionGhost}
                    data-full='true'
                    onclick={browser.exportAccountJson}
                  >
                    <Icon
                      name='download-simple'
                      size={14}
                    />
                    <span>Export account JSON</span>
                  </button>
                  <Form action={api.logoutAction}>
                    <button
                      type='submit'
                      class={css.actionGhost}
                      data-tone='danger'
                      data-full='true'
                    >
                      <Icon
                        name='sign-out'
                        size={14}
                      />
                      <span>Sign out</span>
                    </button>
                  </Form>
                </section>
              </div>
            </WindowContext>
          }
        >
          <div class={css.stage}>
            <div class={css.column}>
              {savedMessage ? (
                <p
                  class={css.alert}
                  role='status'
                >
                  {savedMessage}
                </p>
              ) : null}
              {error ? (
                <p
                  class={css.alert}
                  data-tone='error'
                  role='alert'
                >
                  {error}
                </p>
              ) : null}

              {/* Profile & card */}
              <div
                class={css.panel}
                data-account-panel='profile'
              >
                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Avatar</h2>
                    <p>Upload a JPEG, PNG, WebP, or GIF image.</p>
                  </div>
                  <Form
                    action={api.uploadAvatarAction}
                    encType='multipart/form-data'
                    class={css.avatarPicker}
                  >
                    <Avatar
                      id='ac-form-avatar'
                      src={user.avatar}
                      alt={user.name}
                      size={56}
                      class={css.portrait}
                      data-size='xl'
                    />
                    <input
                      id='ac-avatar-file'
                      name='avatar'
                      type='file'
                      accept='image/jpeg,image/png,image/webp,image/gif'
                      required
                      onchange={browser.previewAvatarFile}
                    />
                    <button
                      type='submit'
                      class={css.actionGhost}
                    >
                      <Icon
                        name='upload-simple'
                        size={14}
                      />
                      <span>Upload avatar</span>
                    </button>
                  </Form>
                </section>

                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Banner</h2>
                    <p>
                      Upload a background image for your user card.
                    </p>
                  </div>
                  <Form
                    action={api.uploadBannerAction}
                    encType='multipart/form-data'
                    class={css.avatarPicker}
                  >
                    <input
                      id='ac-banner-file'
                      name='banner'
                      type='file'
                      accept='image/jpeg,image/png,image/webp,image/gif'
                      required
                    />
                    <button
                      type='submit'
                      class={css.actionGhost}
                    >
                      <Icon
                        name='upload-simple'
                        size={14}
                      />
                      <span>Upload banner</span>
                    </button>
                  </Form>
                </section>

                <Form
                  id='ac-profile-form'
                  action={api.updateProfileAction}
                  class={css.panel}
                >
                  <section class={css.card}>
                    <div class={css.cardHead}>
                      <h2>Identity</h2>
                      <p>
                        Shown on your compact card across all spaces.
                      </p>
                    </div>
                    <div class={css.fieldGrid}>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='ac-name-input'
                        >
                          Display name
                        </label>
                        <input
                          id='ac-name-input'
                          name='name'
                          type='text'
                          required
                          value={user.name}
                          class={css.input}
                          oninput={browser.onProfileInput}
                        />
                      </div>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='ac-presence-input'
                        >
                          Presence
                        </label>
                        <select
                          id='ac-presence-input'
                          name='presence'
                          class={css.select}
                          onchange={browser.onProfileInput}
                        >
                          {api.PRESENCE_OPTIONS.map((opt) => (
                            <option
                              value={opt}
                              selected={user.presence === opt}
                            >
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div class={css.field}>
                      <div class={css.labelRow}>
                        <label
                          class={css.label}
                          htmlFor='ac-note-input'
                        >
                          Status note
                        </label>
                        <span
                          class={css.counter}
                          id='ac-note-count'
                        >
                          {user.mood.length}/{api.MAX_NOTE_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id='ac-note-input'
                        name='mood'
                        maxLength={api.MAX_NOTE_LENGTH}
                        class={css.textarea}
                        placeholder='What are you working on?'
                        oninput={browser.onProfileInput}
                      >
                        {user.mood}
                      </textarea>
                    </div>

                    <div class={css.field}>
                      <label
                        class={css.label}
                        htmlFor='ac-bio-input'
                      >
                        Bio
                      </label>
                      <textarea
                        id='ac-bio-input'
                        name='bio'
                        class={css.textarea}
                        oninput={browser.onProfileInput}
                      >
                        {user.bio}
                      </textarea>
                    </div>

                    <div class={css.fieldGrid}>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='ac-city-input'
                        >
                          City / Location
                        </label>
                        <input
                          id='ac-city-input'
                          name='location'
                          type='text'
                          value={user.location}
                          class={css.input}
                          oninput={browser.onProfileInput}
                        />
                      </div>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='ac-tz-input'
                        >
                          Timezone
                        </label>
                        <select
                          id='ac-tz-input'
                          name='tz'
                          class={css.select}
                          onchange={browser.onProfileInput}
                        >
                          {api.TIMEZONES.map((tz) => (
                            <option
                              value={tz}
                              selected={user.tz === tz}
                            >
                              {tz}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div class={css.field}>
                      <label
                        class={css.label}
                        htmlFor='ac-website-input'
                      >
                        Website
                      </label>
                      <input
                        id='ac-website-input'
                        name='website'
                        type='url'
                        value={user.website ?? ''}
                        placeholder='https://example.com'
                        class={css.input}
                        oninput={browser.onProfileInput}
                      />
                    </div>
                  </section>
                </Form>
              </div>

              {/* Privacy */}
              <div
                class={css.panel}
                data-account-panel='privacy'
                hidden
              >
                <Form
                  action={api.savePrivacyAction}
                  class={css.card}
                >
                  <div class={css.cardHead}>
                    <h2>Visibility defaults</h2>
                    <p>Saved directly to your account in SurrealDB.</p>
                  </div>
                  <div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Show in member directory</strong>
                        <span>
                          Allow members to find you by handle.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='showInDirectory'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.show_in_directory === 1}
                      />
                    </div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Show city on compact card</strong>
                        <span>
                          Display your city alongside join date.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='showCity'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.show_city === 1}
                      />
                    </div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Auto-veil spoilers</strong>
                        <span>
                          Blur marked threads until clicked.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='autoVeilSpoilers'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.auto_veil_spoilers === 1}
                      />
                    </div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Read receipts in DMs</strong>
                        <span>
                          Share when you have read a direct message.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='readReceipts'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.read_receipts === 1}
                      />
                    </div>
                  </div>
                  <div class={css.actionsRow}>
                    <button
                      type='submit'
                      class={css.actionPrimary}
                    >
                      Save privacy settings
                    </button>
                  </div>
                </Form>
              </div>

              {/* Appearance */}
              <div
                class={css.panel}
                data-account-panel='appearance'
                hidden
              >
                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Theme & reading</h2>
                    <p>
                      Active theme: <strong>{prefs.active.id}</strong>{' '}
                      ({prefs.active.mode})
                    </p>
                  </div>
                  <div class={css.actionsRow}>
                    <span class={css.topSub}>
                      Customize colors, light/dark mode, and ambient
                      glow in the Theme Picker.
                    </span>
                    <a
                      href='/themes'
                      class={css.actionPrimary}
                    >
                      Open Theme Picker
                    </a>
                  </div>
                </section>
              </div>

              {/* Notifications */}
              <div
                class={css.panel}
                data-account-panel='notifications'
                hidden
              >
                <Form
                  action={api.saveNotificationsAction}
                  class={css.card}
                >
                  <div class={css.cardHead}>
                    <h2>Low-noise alerts</h2>
                    <p>Saved directly to your account in SurrealDB.</p>
                  </div>
                  <div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Direct mentions</strong>
                        <span>
                          Forum replies, chat pings, and social tags.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='mentions'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.notify_mentions === 1}
                      />
                    </div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Event reminders</strong>
                        <span>
                          Heads-up 30 minutes before RSVPs begin.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='events'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.notify_events === 1}
                      />
                    </div>
                    <div class={css.rowItem}>
                      <div class={css.rowCopy}>
                        <strong>Wiki review requests</strong>
                        <span>
                          When a page edit asks for your sign-off.
                        </span>
                      </div>
                      <input
                        type='checkbox'
                        name='wiki'
                        value='1'
                        class={css.toggleCtrl}
                        checked={user.notify_wiki === 1}
                      />
                    </div>
                  </div>
                  <div class={css.actionsRow}>
                    <button
                      type='submit'
                      class={css.actionPrimary}
                    >
                      Save notification settings
                    </button>
                  </div>
                </Form>
              </div>

              {/* Security & sessions */}
              <div
                class={css.panel}
                data-account-panel='security'
                hidden
              >
                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Change password</h2>
                    <p>
                      Signed in as {user.email}. Passwords use
                      Argon2id.
                    </p>
                  </div>
                  <Form
                    action={api.changePasswordAction}
                    class={css.panel}
                  >
                    <div class={css.field}>
                      <label
                        class={css.label}
                        htmlFor='pw-current'
                      >
                        Current password
                      </label>
                      <input
                        id='pw-current'
                        name='currentPassword'
                        type='password'
                        required
                        autoComplete='current-password'
                        class={css.input}
                      />
                    </div>
                    <div class={css.fieldGrid}>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='pw-new'
                        >
                          New password
                        </label>
                        <input
                          id='pw-new'
                          name='newPassword'
                          type='password'
                          required
                          minLength={8}
                          autoComplete='new-password'
                          class={css.input}
                        />
                      </div>
                      <div class={css.field}>
                        <label
                          class={css.label}
                          htmlFor='pw-confirm'
                        >
                          Confirm password
                        </label>
                        <input
                          id='pw-confirm'
                          name='confirmPassword'
                          type='password'
                          required
                          minLength={8}
                          autoComplete='new-password'
                          class={css.input}
                        />
                      </div>
                    </div>
                    <div class={css.actionsRow}>
                      <button
                        type='submit'
                        class={css.actionPrimary}
                      >
                        Update password
                      </button>
                    </div>
                  </Form>
                </section>

                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Active sessions</h2>
                    <p>
                      {activity.activeSessions} active{' '}
                      {activity.activeSessions === 1
                        ? 'session'
                        : 'sessions'}{' '}
                      in SurrealDB.
                    </p>
                  </div>
                  <div class={css.actionsRow}>
                    <span class={css.topSub}>
                      Your current browser stays signed in if you
                      revoke others.
                    </span>
                    <Form action={api.revokeOtherSessionsAction}>
                      <button
                        type='submit'
                        class={css.actionGhost}
                        data-tone='danger'
                      >
                        Revoke other sessions
                      </button>
                    </Form>
                  </div>
                </section>
              </div>

              {/* Data & storage */}
              <div
                class={css.panel}
                data-account-panel='data'
                hidden
              >
                <section class={css.card}>
                  <div class={css.cardHead}>
                    <h2>Contributions</h2>
                    <p>
                      Live counts linked to your user ID ({user.id}).
                    </p>
                  </div>
                  <div class={css.kvList}>
                    <div class={css.kvRow}>
                      <span>Forum threads</span>
                      <strong>{activity.forumThreads}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Forum replies</span>
                      <strong>{activity.forumReplies}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Social posts</span>
                      <strong>{activity.socialPosts}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Blog posts</span>
                      <strong>{activity.blogPosts}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Events hosted</span>
                      <strong>{activity.eventsHosted}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Marketplace listings</span>
                      <strong>{activity.marketplaceListings}</strong>
                    </div>
                    <div class={css.kvRow}>
                      <span>Wiki pages</span>
                      <strong>{activity.wikiPages}</strong>
                    </div>
                  </div>
                  <div class={css.actionsRow}>
                    <span class={css.topSub}>
                      Download a portable JSON snapshot of your
                      account.
                    </span>
                    <button
                      type='button'
                      class={css.actionGhost}
                      onclick={browser.exportAccountJson}
                    >
                      <Icon
                        name='download-simple'
                        size={14}
                      />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </Window>
      </div>
    </Shell>
  )
}
