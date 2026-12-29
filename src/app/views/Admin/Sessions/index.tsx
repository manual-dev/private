import { getContext } from '#context'
import { Form } from '#ui'
import { formatRelativeTime, formatTimestamp } from '../shared/audit.ts'
import { resolveAdminGate } from '../shared/auth.ts'
import { AdminGate, AdminLayout } from '../shared/layout.tsx'
import * as base from '../shared/layout.css'
import {
  purgeExpiredSessionsAction,
  revokeAllOtherSessionsAction,
  revokeSessionAction
} from './api.ts'
import { listSessions } from './data.ts'
import * as css from './style.css'

import type { SessionRow } from './data.ts'

export const route = '/admin/sessions'

function SessionLine({ session }: { session: SessionRow }) {
  return (
    <div class={session.is_expired ? `${css.row} ${css.rowExpired}` : css.row}>
      <img src={session.user_avatar} alt='' width={36} height={36} class={base.avatar} />

      <div class={css.identity}>
        <div class={css.nameLine}>
          <a href={`/admin/users?member=${encodeURIComponent(session.user_id)}`} class={css.nameLink}>
            {session.user_name}
          </a>
          {session.user_is_admin === 1 ? <span class={css.adminTag}>Admin</span> : null}
        </div>
        <span class={css.sub}>
          {`${session.user_handle} · ${session.user_role}`}
        </span>
      </div>

      <div class={css.times}>
        <span>{`Started ${formatTimestamp(session.created_at)}`}</span>
        <span>
          {session.is_expired
            ? `Expired ${formatRelativeTime(session.expires_at)}`
            : `Expires ${formatRelativeTime(session.expires_at)}`}
        </span>
      </div>

      <div>
        {session.is_current ? (
          <span class={css.currentTag}>
            <span class={css.dotAccent} />
            <span>This device</span>
          </span>
        ) : (
          <Form action={revokeSessionAction}>
            <input type='hidden' name='session_id' value={session.id} />
            <button type='submit' class={session.is_expired ? base.subtleBtn : base.dangerBtn}>
              {session.is_expired ? 'Remove' : 'Sign out'}
            </button>
          </Form>
        )}
      </div>
    </div>
  )
}

export default async function AdminSessionsView() {
  const { admin, signedInUser } = await resolveAdminGate()
  if (!admin) {
    return <AdminGate signedInUser={signedInUser} />
  }

  const url = new URL(getContext().request.url)
  const filter = url.searchParams.get('status')?.trim() || 'active'
  const { sessions, counts } = await listSessions(filter)

  const currentSessions = sessions.filter((s) => s.is_current && !s.is_expired)
  const otherActive = sessions.filter((s) => !s.is_current && !s.is_expired)
  const expired = sessions.filter((s) => s.is_expired)

  const tabs = [
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'expired', label: 'Expired', count: counts.expired },
    { key: 'all', label: 'All', count: counts.all }
  ]

  const headerAction = counts.expired > 0 ? (
    <Form action={purgeExpiredSessionsAction}>
      <button type='submit' class={base.ghostBtn}>Clear expired</button>
    </Form>
  ) : counts.active > 1 ? (
    <Form action={revokeAllOtherSessionsAction}>
      <button type='submit' class={base.dangerBtn}>Sign out others</button>
    </Form>
  ) : null

  return (
    <AdminLayout
      title='Sessions'
      activePath='/admin/sessions'
      admin={admin}
      actions={headerAction}
    >
      <div class={css.toolbar}>
        <nav class={css.tabRow} aria-label='Filter sessions'>
          {tabs.map((tab) => (
            <a
              href={tab.key === 'active' ? '/admin/sessions' : `/admin/sessions?status=${tab.key}`}
              class={filter === tab.key ? `${css.tab} ${css.tabActive}` : css.tab}
            >
              <span>{tab.label}</span>
              <span class={css.tabCount}>{tab.count}</span>
            </a>
          ))}
        </nav>

        {counts.expired > 0 && counts.active > 1 ? (
          <Form action={revokeAllOtherSessionsAction}>
            <button type='submit' class={base.dangerBtn}>Sign out others</button>
          </Form>
        ) : null}
      </div>

      {sessions.length === 0 ? (
        <div class={base.empty}>
          <span class={base.emptyTitle}>
            {filter === 'expired' ? 'No expired sessions' : 'No active sessions'}
          </span>
        </div>
      ) : (
        <div class={css.groups}>
          {currentSessions.length > 0 ? (
            <section class={css.group}>
              <h2 class={css.groupTitle}>This device</h2>
              <div class={css.list}>
                {currentSessions.map((s) => <SessionLine session={s} />)}
              </div>
            </section>
          ) : null}

          {otherActive.length > 0 ? (
            <section class={css.group}>
              <h2 class={css.groupTitle}>{`Other active (${otherActive.length})`}</h2>
              <div class={css.list}>
                {otherActive.map((s) => <SessionLine session={s} />)}
              </div>
            </section>
          ) : null}

          {expired.length > 0 ? (
            <section class={css.group}>
              <h2 class={css.groupTitle}>{`Expired (${expired.length})`}</h2>
              <div class={css.list}>
                {expired.map((s) => <SessionLine session={s} />)}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </AdminLayout>
  )
}
